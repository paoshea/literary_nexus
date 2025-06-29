import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, MessageCircle, Users, TrendingUp, Plus, Star, Clock, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function ReaderDashboard() {
  const { user } = useAuth();

  const { data: ownedBooks } = useQuery({
    queryKey: ["/api/user/owned-books"],
  });

  const { data: readingProgress } = useQuery({
    queryKey: ["/api/user/reading-progress"],
  });

  const { data: recentMessages } = useQuery({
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
        <Button className="glass-button touch-target font-body font-semibold">
          <Plus className="h-4 w-4 mr-2" />
          Verify New Book
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books Owned</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ownedBooks?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Verified books</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reading Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">78%</div>
            <p className="text-xs text-muted-foreground">Average completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Author Chats</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentMessages?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Active conversations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Community Points</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,340</div>
            <p className="text-xs text-muted-foreground">From discussions</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="library" className="space-y-6">
        <TabsList>
          <TabsTrigger value="library">My Library</TabsTrigger>
          <TabsTrigger value="progress">Reading Progress</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="community">Community</TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Your Books</h2>
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Add Book
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ownedBooks?.length > 0 ? (
              ownedBooks.map((ownership: any) => (
                <Card key={ownership.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <BookOpen className="h-8 w-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{ownership.book?.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{ownership.book?.author}</p>
                        <Badge variant="secondary" className="mb-3">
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
                  <Button>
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
            {readingProgress?.length > 0 ? (
              readingProgress.map((progress: any) => (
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
            {recentMessages?.length > 0 ? (
              recentMessages.map((message: any) => (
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