import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/navbar";
import { BookCard } from "@/components/book-card";
import { useAuth } from "@/hooks/useAuth";
import { BookOpen, MessageCircle, Users, TrendingUp, Calendar, Clock } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();

  const { data: ownedBooks = [], isLoading: booksLoading } = useQuery({
    queryKey: ["/api/my-books"],
  });

  const { data: readingProgress = [], isLoading: progressLoading } = useQuery({
    queryKey: ["/api/my-reading-progress"],
  });

  const { data: liveSessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/live-sessions"],
  });

  const stats = {
    booksVerified: ownedBooks.length,
    conceptsApplied: readingProgress.reduce((sum: number, p: any) => sum + (p.conceptsApplied || 0), 0),
    authorsConnected: new Set(ownedBooks.map((book: any) => book.book.authorUserId)).size,
    avgProgress: readingProgress.length > 0 
      ? Math.round(readingProgress.reduce((sum: number, p: any) => sum + (p.progressPercentage || 0), 0) / readingProgress.length)
      : 0
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-2">
            Welcome back, {user?.firstName || "Reader"}!
          </h1>
          <p className="text-gray-600">Continue your learning journey with your verified books</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/messages">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900">Enhanced Messaging</h3>
                    <p className="text-sm text-blue-700">Chat with authors and AI assistants</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/live-sessions">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-purple-900">Live Sessions</h3>
                    <p className="text-sm text-purple-700">Join author discussions and Q&As</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/community">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-900">Community Forum</h3>
                    <p className="text-sm text-green-700">Discuss books with fellow readers</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-8 h-8 text-primary" />
                <div>
                  <div className="text-2xl font-bold text-neutral-900">{stats.booksVerified}</div>
                  <div className="text-sm text-gray-600">Books Verified</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-8 h-8 text-green-500" />
                <div>
                  <div className="text-2xl font-bold text-neutral-900">{stats.conceptsApplied}</div>
                  <div className="text-sm text-gray-600">Concepts Applied</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Users className="w-8 h-8 text-purple-500" />
                <div>
                  <div className="text-2xl font-bold text-neutral-900">{stats.authorsConnected}</div>
                  <div className="text-sm text-gray-600">Authors Connected</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-8 h-8 text-amber-500" />
                <div>
                  <div className="text-2xl font-bold text-neutral-900">{stats.avgProgress}%</div>
                  <div className="text-sm text-gray-600">Avg Progress</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Continue Reading */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BookOpen className="w-5 h-5" />
                  <span>Continue Reading</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {progressLoading ? (
                  <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-2 bg-gray-200 rounded"></div>
                  </div>
                ) : readingProgress.length > 0 ? (
                  <div className="space-y-4">
                    {readingProgress.slice(0, 3).map((progress: any) => (
                      <div key={progress.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold text-neutral-900">{progress.book.title}</h3>
                            <p className="text-sm text-gray-600">by {progress.book.author}</p>
                          </div>
                          <Badge variant="outline">{progress.progressPercentage}% complete</Badge>
                        </div>
                        <Progress value={progress.progressPercentage} className="mb-2" />
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>Chapter {progress.currentChapter} of {progress.totalChapters}</span>
                          <span>{progress.conceptsApplied} concepts applied</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No reading progress yet. Start reading your verified books!</p>
                    <Link href="/verify-book">
                      <Button className="mt-4">Verify Your First Book</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Your Books */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <BookOpen className="w-5 h-5" />
                    <span>Your Verified Books</span>
                  </CardTitle>
                  <Link href="/verify-book">
                    <Button variant="outline" size="sm">Add Book</Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {booksLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-48 bg-gray-200 rounded-lg mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-1"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : ownedBooks.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {ownedBooks.map((ownership: any) => (
                      <BookCard key={ownership.id} book={ownership.book} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">You haven't verified any books yet.</p>
                    <Link href="/verify-book">
                      <Button>Verify Your First Book</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Live Sessions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Live Sessions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sessionsLoading ? (
                  <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ) : liveSessions.length > 0 ? (
                  <div className="space-y-4">
                    {liveSessions.slice(0, 3).map((session: any) => (
                      <div key={session.id} className="border rounded-lg p-3">
                        <h4 className="font-semibold text-sm text-neutral-900 mb-1">{session.title}</h4>
                        <p className="text-xs text-gray-600 mb-2">with {session.author.firstName} {session.author.lastName}</p>
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="w-3 h-3 mr-1" />
                          <span>{new Date(session.scheduledAt).toLocaleDateString()}</span>
                        </div>
                        <div className="mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {session.currentAttendees || 0} attending
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No upcoming sessions</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/verify-book">
                  <Button variant="outline" className="w-full justify-start">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Verify New Book
                  </Button>
                </Link>
                {user?.isAuthor && (
                  <Link href="/author-dashboard">
                    <Button variant="outline" className="w-full justify-start">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Author Dashboard
                    </Button>
                  </Link>
                )}
                <Button variant="outline" className="w-full justify-start" disabled>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Browse Community
                </Button>
              </CardContent>
            </Card>

            {/* Subscription Status */}
            <Card>
              <CardHeader>
                <CardTitle>Your Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <Badge variant="outline" className="mb-2">
                    {user?.subscriptionTier?.toUpperCase() || "FREE"}
                  </Badge>
                  <p className="text-sm text-gray-600 mb-4">
                    {user?.subscriptionTier === "free" ? "5 AI questions/month" : "Unlimited AI questions"}
                  </p>
                  {user?.subscriptionTier === "free" && (
                    <Button size="sm" className="w-full">
                      Upgrade Plan
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
