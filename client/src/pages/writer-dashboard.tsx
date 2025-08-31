import { useAuth } from "@/hooks/useAuth";
import { getUserTier } from "@/lib/subscription-utils";
import type { WritingStats, BookWithProgress } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { 
  BookOpen, 
  PenTool, 
  Target, 
  TrendingUp, 
  Users, 
  Clock,
  Award,
  BarChart3,
  Edit3,
  Library,
  Lightbulb,
  ArrowRight,
  Lock,
  Star
} from "lucide-react";
import { Link } from "wouter";
import { InspirationalQuote } from "@/components/inspirational-quote";

export default function WriterDashboard() {
  const { user, isAuthenticated } = useAuth();
  const userTier = getUserTier(user);

  // Fetch writing stats
  const { data: writingStats } = useQuery<WritingStats>({
    queryKey: ['/api/writing/stats'],
    enabled: !!user
  });

  // Fetch user books
  const { data: books = [] } = useQuery<BookWithProgress[]>({
    queryKey: ['/api/author/books'],
    enabled: !!user
  });

  const getAnalyticsAccess = () => {
    switch (userTier) {
      case 'free': return { hasAccess: false, requiredTier: 'Author ($12.99/mo)' };
      case 'reader': return { hasAccess: false, requiredTier: 'Author ($12.99/mo)' };
      case 'author':
      case 'self_publisher':
      case 'publisher':
      case 'platform_owner':
        return { hasAccess: true, requiredTier: null };
      default: return { hasAccess: false, requiredTier: 'Author ($12.99/mo)' };
    }
  };

  const analyticsAccess = getAnalyticsAccess();

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Please log in to access your writing dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const recentBooks = books.slice(0, 3);
  const totalWordCount = writingStats?.totalWords || 0;
  const booksInProgress = books.filter((book: any) => book.status === 'draft').length;
  const completedBooks = books.filter((book: any) => book.status === 'published').length;

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Your Library & Writing Experience
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your writing journey and creative progress
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="px-3 py-1">
            {userTier === 'free' ? 'Free Writer' : 
             userTier === 'reader' ? 'Reader' :
             userTier === 'author' ? 'Author' :
             userTier === 'self_publisher' ? 'Self-Publisher' :
             userTier === 'publisher' ? 'Publisher' : 
             'Platform Owner'}
          </Badge>
        </div>
      </div>

      {/* Inspirational Quote */}
      <InspirationalQuote />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Total Books</p>
                <p className="text-2xl font-bold">{books.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Edit3 className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{booksInProgress}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Award className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{completedBooks}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <PenTool className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Total Words</p>
                <p className="text-2xl font-bold">{totalWordCount.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Books */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Library className="w-5 h-5" />
              Recent Books
            </CardTitle>
            <CardDescription>Your latest writing projects</CardDescription>
          </CardHeader>
          <CardContent>
            {recentBooks.length > 0 ? (
              <div className="space-y-4">
                {recentBooks.map((book: any) => (
                  <div key={book.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{book.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {book.status === 'draft' ? 'In Progress' : 'Completed'}
                      </p>
                    </div>
                    <Link href={`/book-editor/${book.id}`}>
                      <Button size="sm" variant="ghost">
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No books yet. Start your first book!</p>
                <Link href="/author-books">
                  <Button className="mt-4">
                    <PenTool className="w-4 h-4 mr-2" />
                    Create Your First Book
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analytics Access */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Writing Analytics
            </CardTitle>
            <CardDescription>
              Track your writing progress and insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analyticsAccess.hasAccess ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Reading Analytics</h4>
                    <p className="text-sm text-muted-foreground">Track reading patterns and habits</p>
                  </div>
                  <Link href="/reading-analytics">
                    <Button size="sm">
                      View Reading Analytics
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Writing Analytics</h4>
                    <p className="text-sm text-muted-foreground">Monitor your writing goals and achievements</p>
                  </div>
                  <Link href="/writing-analytics">
                    <Button size="sm">
                      View Writing Analytics
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2">Analytics available with {analyticsAccess.requiredTier}</p>
                <Button variant="outline" asChild>
                  <Link href="/profile">
                    <Star className="w-4 h-4 mr-2" />
                    Upgrade Now
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Writing Tools */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              Writing Tools
            </CardTitle>
            <CardDescription>Enhance your writing experience</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Link href="/bullet-journal" className="block">
                <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-blue-900 dark:text-blue-100">Bullet Journal</h4>
                      <p className="text-sm text-blue-700 dark:text-blue-300">Track ideas, goals, and get AI-powered prompts</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-600" />
                </div>
              </Link>

              <Link href="/author-books" className="block">
                <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div>
                    <h4 className="font-medium">Create & Edit Books</h4>
                    <p className="text-sm text-muted-foreground">Write and manage your books</p>
                  </div>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>

              <Link href="/writing-challenges" className="block">
                <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div>
                    <h4 className="font-medium">Writing Challenges</h4>
                    <p className="text-sm text-muted-foreground">Join challenges and build habits</p>
                  </div>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Writing Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Writing Insights
            </CardTitle>
            <CardDescription>Your writing journey at a glance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Writing Streak</span>
                  <span>{writingStats?.currentStreak || 0} days</span>
                </div>
                <Progress value={Math.min((writingStats?.currentStreak || 0) * 10, 100)} />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Monthly Goal</span>
                  <span>{Math.round(((writingStats?.wordsThisMonth || 0) / 50000) * 100)}%</span>
                </div>
                <Progress value={Math.min(((writingStats?.wordsThisMonth || 0) / 50000) * 100, 100)} />
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Keep writing consistently to maintain your streak and reach your goals!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}