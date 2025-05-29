import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/navbar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { SubmissionWorkflow } from "@/components/submission-workflow";
import { LiveSessions } from "@/components/live-sessions";
import { SubmissionWorkflowUI } from "@/components/submission-workflow-ui";
import { Link } from "wouter";
import { 
  DollarSign, 
  Users, 
  BookOpen, 
  MessageCircle, 
  TrendingUp, 
  Calendar,
  BarChart3,
  Eye,
  Star,
  FileText
} from "lucide-react";

export default function AuthorDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: authorBooks = [], isLoading: booksLoading } = useQuery({
    queryKey: ["/api/author/books"],
    enabled: user?.isAuthor,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/messages"],
    enabled: user?.isAuthor,
  });

  const { data: liveSessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/live-sessions", user?.id],
    enabled: user?.isAuthor,
  });

  const makeAuthorMutation = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/user/make-author"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success!",
        description: "You are now registered as an author. You can start claiming your books.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to register as author",
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return <div>Loading...</div>;
  }

  if (!user.isAuthor) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card className="text-center">
            <CardContent className="p-8">
              <BookOpen className="w-16 h-16 text-primary mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-neutral-900 mb-4">Become an Author</h1>
              <p className="text-gray-600 mb-6">
                Join our platform as an author to connect with readers, monetize your expertise, 
                and create lasting impact through your books.
              </p>
              <Button 
                onClick={() => makeAuthorMutation.mutate()}
                disabled={makeAuthorMutation.isPending}
                size="lg"
              >
                {makeAuthorMutation.isPending ? "Registering..." : "Register as Author"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Mock stats - in production these would come from actual analytics
  const stats = {
    monthlyRevenue: 3247,
    activeReaders: 1432,
    totalBooks: authorBooks.length,
    messagesSent: messages.filter((m: any) => m.fromUserId === user.id).length,
    messagesReceived: messages.filter((m: any) => m.toUserId === user.id).length,
    upcomingSessions: liveSessions.filter((s: any) => new Date(s.scheduledAt) > new Date()).length
  };

  const recentMessages = messages
    .filter((m: any) => m.toUserId === user.id)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-2">
            Author Dashboard
          </h1>
          <p className="text-gray-600">Manage your books, connect with readers, and track your impact</p>
        </div>

        {/* Author Tools */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/submissions">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900">Submissions</h3>
                    <p className="text-sm text-blue-700">Track book review status</p>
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
                    <p className="text-sm text-purple-700">Schedule reader Q&As</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/messages">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-900">Messages</h3>
                    <p className="text-sm text-green-700">Connect with readers</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/analytics">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-orange-900">Analytics</h3>
                    <p className="text-sm text-orange-700">Track reader engagement</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-8 h-8 text-green-500" />
                <div>
                  <div className="text-2xl font-bold text-neutral-900">${stats.monthlyRevenue.toLocaleString()}</div>
                  <div className="text-sm text-gray-600">Monthly Revenue</div>
                  <div className="text-xs text-green-600 flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +23% this month
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Users className="w-8 h-8 text-purple-500" />
                <div>
                  <div className="text-2xl font-bold text-neutral-900">{stats.activeReaders.toLocaleString()}</div>
                  <div className="text-sm text-gray-600">Active Readers</div>
                  <div className="text-xs text-green-600 flex items-center mt-1">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +12% this week
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-8 h-8 text-primary" />
                <div>
                  <div className="text-2xl font-bold text-neutral-900">{stats.totalBooks}</div>
                  <div className="text-sm text-gray-600">Books Claimed</div>
                  <div className="text-xs text-gray-500 mt-1">On platform</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-8 h-8 text-amber-500" />
                <div>
                  <div className="text-2xl font-bold text-neutral-900">{stats.messagesReceived}</div>
                  <div className="text-sm text-gray-600">New Messages</div>
                  <div className="text-xs text-gray-500 mt-1">This week</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Messages */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <MessageCircle className="w-5 h-5" />
                    <span>Recent Messages</span>
                  </CardTitle>
                  <Badge variant="outline">{stats.messagesReceived} unread</Badge>
                </div>
              </CardHeader>
              <CardContent>
                {messagesLoading ? (
                  <div className="animate-pulse space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex space-x-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentMessages.length > 0 ? (
                  <div className="space-y-4">
                    {recentMessages.map((message: any) => (
                      <div key={message.id} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-semibold">
                            {message.fromUserId?.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-sm">Reader</span>
                            <span className="text-xs text-gray-500">
                              {new Date(message.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{message.content}</p>
                          {message.price && parseFloat(message.price) > 0 && (
                            <Badge variant="outline" className="text-xs">
                              ${message.price} Premium Message
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full">
                      View All Messages
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No messages yet</p>
                    <p className="text-sm text-gray-500">Start engaging with your readers!</p>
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
                    <span>Your Books</span>
                  </CardTitle>
                  <Button variant="outline" size="sm">
                    Claim More Books
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {booksLoading ? (
                  <div className="animate-pulse space-y-4">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-20 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                ) : authorBooks.length > 0 ? (
                  <div className="space-y-6">
                    {authorBooks.map((book: any) => (
                      <div key={book.id} className="space-y-4">
                        <div className="flex items-start space-x-4 p-4 border rounded-lg">
                          <div className="w-16 h-20 bg-gradient-to-br from-primary to-secondary rounded flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-neutral-900">{book.title}</h3>
                            <p className="text-sm text-gray-600 mb-2">{book.description}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <span className="flex items-center">
                                <Eye className="w-3 h-3 mr-1" />
                                {Math.floor(Math.random() * 1000) + 100} readers
                              </span>
                              <span className="flex items-center">
                                <MessageCircle className="w-3 h-3 mr-1" />
                                {Math.floor(Math.random() * 50) + 5} messages
                              </span>
                              <span className="flex items-center">
                                <Star className="w-3 h-3 mr-1" />
                                {(Math.random() * 2 + 3).toFixed(1)}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-semibold text-green-600">
                              ${(Math.random() * 500 + 100).toFixed(0)}
                            </div>
                            <div className="text-xs text-gray-500">This month</div>
                          </div>
                        </div>
                        <SubmissionWorkflow book={book} userRole="author" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No books claimed yet</p>
                    <Button>Claim Your First Book</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Performance Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5" />
                  <span>Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Response Rate</span>
                  <span className="font-semibold">94%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Avg Response Time</span>
                  <span className="font-semibold">2.4 hours</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Reader Satisfaction</span>
                  <span className="font-semibold">4.8/5</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">This Month Growth</span>
                  <span className="font-semibold text-green-600">+18%</span>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Sessions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Live Sessions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sessionsLoading ? (
                  <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ) : stats.upcomingSessions > 0 ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-amber-50 rounded-lg">
                      <h4 className="font-semibold text-sm text-neutral-900 mb-1">Advanced Portfolio Strategies</h4>
                      <p className="text-xs text-gray-600 mb-2">January 20, 2024 • 3:00 PM EST</p>
                      <Badge variant="secondary" className="text-xs">47 registered</Badge>
                    </div>
                    <Button variant="outline" size="sm" className="w-full">
                      Schedule New Session
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-3">No upcoming sessions</p>
                    <Button size="sm" className="w-full">
                      Schedule Session
                    </Button>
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
                <Button variant="outline" className="w-full justify-start">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Reply to Messages
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Live Session
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Update Book Info
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
