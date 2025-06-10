import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Video, Search, MessageCircle, Star, CheckCircle, Globe } from "lucide-react";
import { Link } from "wouter";

export default function ForReaders() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 pt-14">
      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <BookOpen className="h-12 w-12 text-blue-600" />
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 dark:text-white">
              For Readers
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Discover a new way to engage with books and connect directly with your favorite authors through our interactive platform.
          </p>
        </div>

        {/* Key Features */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <span>Verify Books</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Ensure authenticity of your favorite books with our blockchain-powered verification system. Check if the author truly wrote the book and verify its publication details.
              </p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Instant book authenticity verification</li>
                <li>• Author identity confirmation</li>
                <li>• Publication history tracking</li>
                <li>• Copyright protection verification</li>
              </ul>
              <Link href="/verify-book">
                <Button className="mt-4 w-full">Start Verifying Books</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Search className="h-8 w-8 text-blue-600" />
                <span>Browse Authors</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Discover new authors and explore the complete works of your favorites. Search by genre, writing style, or personal interests to find your next great read.
              </p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Advanced author search and filters</li>
                <li>• Author biography and background</li>
                <li>• Complete bibliography browsing</li>
                <li>• Author availability for live sessions</li>
              </ul>
              <Link href="/search">
                <Button className="mt-4 w-full">Browse Authors Now</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Users className="h-8 w-8 text-purple-600" />
                <span>Join Communities</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Connect with fellow readers who share your passion. Participate in book discussions, share insights, and join reading groups around specific books or genres.
              </p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Book-specific discussion forums</li>
                <li>• Reading group participation</li>
                <li>• Chapter-by-chapter discussions</li>
                <li>• Reader review and rating system</li>
              </ul>
              <Link href="/community">
                <Button className="mt-4 w-full">Join Communities</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Video className="h-8 w-8 text-red-600" />
                <span>Live Sessions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Attend exclusive live sessions with authors. Ask questions directly, participate in Q&A sessions, and get insights into the writing process and story behind the books.
              </p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Live author Q&A sessions</li>
                <li>• Interactive book discussions</li>
                <li>• Writing process insights</li>
                <li>• Exclusive author announcements</li>
              </ul>
              <Link href="/live-sessions">
                <Button className="mt-4 w-full">View Live Sessions</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Additional Features */}
        <div className="space-y-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <MessageCircle className="h-8 w-8 text-orange-600" />
                <span>Direct Author Communication</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Message Authors Directly</h4>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">
                    Send private messages to authors about their books, ask questions about characters or plot points, or simply express your appreciation for their work.
                  </p>
                  <Link href="/messages">
                    <Button variant="outline">Start Messaging</Button>
                  </Link>
                </div>
                <div>
                  <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Real-time Notifications</h4>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">
                    Get notified when your favorite authors publish new chapters, respond to your messages, or schedule live sessions.
                  </p>
                  <Link href="/notifications">
                    <Button variant="outline">Manage Notifications</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Star className="h-8 w-8 text-yellow-600" />
                <span>Enhanced Reading Experience</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Progress Tracking</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Keep track of your reading progress across all books and chapters.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Multiple Formats</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Read books in HTML, PDF, or interactive formats based on your preference.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Offline Access</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Download books for offline reading when you're not connected to the internet.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Subscription Plans */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Reader Subscription Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Free Reader</h3>
                <div className="text-3xl font-bold text-blue-600 mb-4">$0<span className="text-sm font-normal">/month</span></div>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <li>• Access to public books and content</li>
                  <li>• Basic community participation</li>
                  <li>• Limited live session access</li>
                  <li>• Basic book verification</li>
                </ul>
                <Button variant="outline" className="w-full">Get Started Free</Button>
              </div>
              
              <div className="text-center border-2 border-blue-500 rounded-lg p-6 relative">
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white">
                  Recommended
                </Badge>
                <h3 className="text-xl font-semibold mb-4">Premium Reader</h3>
                <div className="text-3xl font-bold text-blue-600 mb-4">$9<span className="text-sm font-normal">/month</span></div>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <li>• Full access to all books and content</li>
                  <li>• Priority access to live sessions</li>
                  <li>• Direct messaging with authors</li>
                  <li>• Advanced search and filtering</li>
                  <li>• Offline reading capabilities</li>
                  <li>• Priority customer support</li>
                </ul>
                <Button className="w-full">Upgrade to Premium</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">Ready to Start Reading?</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
            Join thousands of readers who are already connecting with their favorite authors.
          </p>
          <div className="space-x-4">
            <Link href="/auth/register">
              <Button size="lg">Create Account</Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" size="lg">Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}