import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, MessageCircle, Users, TrendingUp, Plus, Star, Clock, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import SubscriptionStatusCard from "@/components/subscription-status-card";
import { PersistentContinueReading } from "@/components/persistent-continue-reading";

/* ---- Add minimal types for query results ---- */
interface OwnedBook {
  id: string | number;
  book?: {
    title?: string;
    author?: string;
    category?: string;
  };
}

interface ReadingProgress {
  id: string | number;
  book?: { title?: string; author?: string };
  currentChapter: number;
  progressPercentage: number;
  conceptsApplied: number;
}

interface RecentMessage {
  id: string | number;
  fromUser?: { firstName?: string; lastName?: string };
  content?: string;
  createdAt: string;
  isRead?: boolean;
}

export default function ReaderDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: ownedBooks } = useQuery<OwnedBook[]>({
    queryKey: ["/api/user/owned-books"],
  });

  const { data: readingProgress } = useQuery<ReadingProgress[]>({
    queryKey: ["/api/user/reading-progress"],
  });

  const { data: recentMessages } = useQuery<RecentMessage[]>({
    queryKey: ["/api/user/messages"],
  });

  return (
    <div className="min-h-screen bg-literary pt-20 lg:pt-16">
      <div className="container mx-auto px-6 py-8">
      {/* Enhanced Header with Literary Glassmorphic Styling */}
      <div className="flex justify-between items-center mb-8 content-reveal">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-amber">Welcome back, {user?.firstName || 'Reader'}!</h1>
          <p className="font-body text-text-secondary">Continue your learning journey</p>
        </div>
        <Button 
          className="glass-button touch-target font-body font-semibold"
          onClick={() => setLocation("/verify-book")}
        >
          <Plus className="h-4 w-4 mr-2" />
          Verify New Book
        </Button>
      </div>

      {/* Subscription Status Card */}
      <div className="mb-8 content-reveal">
        <SubscriptionStatusCard compact showUpgradePrompts />
      </div>

      {/* Reading Session Continuity */}
      <div className="mb-8 content-reveal">
        <PersistentContinueReading variant="full" showTodayProgress showStreakStatus />
      </div>

      {/* Enhanced Quick Stats with Glassmorphic Styling */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
          <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Books Owned</CardTitle>
            <div className="w-8 h-8 glass-widget bg-gradient-to-br from-blue-100/80 to-blue-200/60 rounded-lg flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-2xl font-bold text-primary-amber">{ownedBooks?.length ?? 0}</div>
            <p className="font-body text-xs text-text-secondary">Verified books</p>
          </CardContent>
        </Card>

        <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
          <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Reading Progress</CardTitle>
            <div className="w-8 h-8 glass-widget bg-gradient-to-br from-green-100/80 to-green-200/60 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-2xl font-bold text-primary-amber">78%</div>
            <p className="font-body text-xs text-text-secondary">Average completion</p>
          </CardContent>
        </Card>

        <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
          <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Author Chats</CardTitle>
            <div className="w-8 h-8 glass-widget bg-gradient-to-br from-purple-100/80 to-purple-200/60 rounded-lg flex items-center justify-center">
              <MessageCircle className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-2xl font-bold text-primary-amber">{recentMessages?.length ?? 0}</div>
            <p className="font-body text-xs text-text-secondary">Active conversations</p>
          </CardContent>
        </Card>

        <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
          <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Community Points</CardTitle>
            <div className="w-8 h-8 glass-widget bg-gradient-to-br from-amber-100/80 to-amber-200/60 rounded-lg flex items-center justify-center">
              <Star className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-2xl font-bold text-primary-amber">2,340</div>
            <p className="font-body text-xs text-text-secondary">From discussions</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="library" className="space-y-6">
        <TabsList className="glass-card">
          <TabsTrigger value="library" className="font-body touch-target">My Library</TabsTrigger>
          <TabsTrigger value="progress" className="font-body touch-target">Reading Progress</TabsTrigger>
          <TabsTrigger value="messages" className="font-body touch-target">Messages</TabsTrigger>
          <TabsTrigger value="community" className="font-body touch-target">Community</TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-2xl font-semibold text-primary-amber">Your Books</h2>
            <Button variant="outline" className="glass-button border-primary-amber/50 text-primary-amber hover:bg-primary-amber/10 font-body touch-target">
              <Plus className="h-4 w-4 mr-2" />
              Add Book
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(ownedBooks?.length ?? 0) > 0 ? (
              (ownedBooks ?? []).map((ownership: OwnedBook) => (
                <Card key={ownership.id} className="glass-card group hover:glass-hover-effect content-reveal swipeable">
                  <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-20 glass-widget bg-gradient-to-br from-blue-100/80 to-purple-200/60 rounded-lg flex items-center justify-center shadow-lg">
                        <BookOpen className="h-8 w-8 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display font-semibold mb-1 text-primary-amber">{ownership.book?.title}</h3>
                        <p className="font-body text-sm text-text-secondary mb-2">{ownership.book?.author}</p>
                        <Badge variant="secondary" className="glass-widget bg-primary-amber/20 text-primary-amber border-primary-amber/30 font-body mb-3">
                          {ownership.book?.category}
                        </Badge>
                        <div className="space-y-2">
                          <Button size="sm" className="w-full">
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Chat with AI
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No books yet</h3>
                  <p className="text-muted-foreground mb-4">Verify your first book to get started</p>
                  <Button onClick={() => setLocation("/verify-book")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Verify Your First Book
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <h2 className="text-2xl font-semibold">Reading Progress</h2>

          <div className="space-y-4">
            {(readingProgress?.length ?? 0) > 0 ? (
              (readingProgress ?? []).map((progress: ReadingProgress) => (
                <Card key={progress.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold">{progress.book?.title}</h3>
                        <p className="text-sm text-muted-foreground">{progress.book?.author}</p>
                      </div>
                      <Badge variant="outline">Chapter {progress.currentChapter}</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{progress.progressPercentage}%</span>
                      </div>
                      <Progress value={progress.progressPercentage} className="w-full" />
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <span className="text-sm text-muted-foreground">
                        {progress.conceptsApplied} concepts applied
                      </span>
                      <Button size="sm" variant="outline">
                        Continue Reading
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Start reading to track progress</h3>
                  <p className="text-muted-foreground">Your reading progress will appear here</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="messages" className="space-y-6">
          <h2 className="text-2xl font-semibold">Recent Conversations</h2>

          <div className="space-y-4">
            {(recentMessages?.length ?? 0) > 0 ? (
              (recentMessages ?? []).map((message: RecentMessage) => (
                <Card key={message.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-semibold">
                            {message.fromUser?.firstName?.[0] || 'A'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{message.fromUser?.firstName} {message.fromUser?.lastName}</p>
                          <p className="text-sm text-muted-foreground truncate max-w-md">
                            {message.content}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {new Date(message.createdAt).toLocaleDateString()}
                        </p>
                        {!message.isRead && (
                          <Badge variant="destructive" className="mt-1">New</Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
                  <p className="text-muted-foreground">Start chatting with authors about your books</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="community" className="space-y-6">
          <h2 className="text-2xl font-semibold">Community Activity</h2>

          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Join the conversation</h3>
              <p className="text-muted-foreground mb-4">Connect with other readers and discuss your favorite books</p>
              <Button>
                <Users className="h-4 w-4 mr-2" />
                Explore Communities
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}
