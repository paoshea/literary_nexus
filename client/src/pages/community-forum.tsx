import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { Search, MessageSquare, Users, TrendingUp, Clock, Star, BookOpen, Heart, Reply, Plus } from "lucide-react";

export default function CommunityForum() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Fetch user's books for post creation
  const { data: userBooks = [] } = useQuery({
    queryKey: ["/api/author/books"],
    enabled: isAuthenticated,
  });

  // Fetch all forum posts
  const { data: forumPosts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["/api/forum/posts", searchTerm, selectedBookId],
    queryFn: async () => {
      let url = "/api/forum/posts";
      const params = new URLSearchParams();
      if (selectedBookId) params.append("bookId", selectedBookId.toString());
      if (searchTerm.trim()) params.append("search", searchTerm.trim());
      if (params.toString()) url += `?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
  });

  // Create new forum post
  const createPostMutation = useMutation({
    mutationFn: (data: { title: string; content: string; bookId: number }) =>
      apiRequest("POST", "/api/forum/posts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
      setIsCreatePostOpen(false);
      setNewPostTitle("");
      setNewPostContent("");
      setSelectedBookId(null);
      toast({
        title: "Post created successfully",
        description: "Your forum post has been published.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Like a forum post
  const likePostMutation = useMutation({
    mutationFn: (postId: number) => apiRequest("POST", `/api/forum/posts/${postId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
    },
  });

  const handleCreatePost = () => {
    if (!selectedBookId || !newPostTitle.trim() || !newPostContent.trim()) {
      toast({
        title: "Missing information",
        description: "Please fill in all fields and select a book.",
        variant: "destructive",
      });
      return;
    }

    createPostMutation.mutate({
      title: newPostTitle,
      content: newPostContent,
      bookId: selectedBookId,
    });
  };

  // Mock categories for now - can be enhanced later with real data
  const forumCategories = [
    {
      id: 1,
      name: "General Discussion",
      description: "Talk about books, reading, and the BookBridge platform",
      postCount: 1247,
      memberCount: 892,
      latestPost: {
        title: "Welcome new members!",
        author: "BookBridge Team",
        timestamp: "2 hours ago"
      }
    },
    {
      id: 2,
      name: "Author Support",
      description: "Get help with publishing, writing tips, and author tools",
      postCount: 623,
      memberCount: 234,
      latestPost: {
        title: "Tips for engaging with readers",
        author: "Sarah Johnson",
        timestamp: "4 hours ago"
      }
    },
    {
      id: 3,
      name: "Book Recommendations",
      description: "Share and discover your next great read",
      postCount: 2156,
      memberCount: 1543,
      latestPost: {
        title: "Best sci-fi books of 2024",
        author: "Michael Chen",
        timestamp: "1 hour ago"
      }
    },
    {
      id: 4,
      name: "Technical Support",
      description: "Get help with platform features and report issues",
      postCount: 445,
      memberCount: 567,
      latestPost: {
        title: "How to upload DOCX files",
        author: "Support Team",
        timestamp: "30 minutes ago"
      }
    }
  ];

  const trendingTopics = [
    {
      id: 1,
      title: "How to build a loyal reader base",
      author: "Emma Wilson",
      replies: 23,
      views: 342,
      category: "Author Support",
      timestamp: "3 hours ago"
    },
    {
      id: 2,
      title: "Best fantasy novels for beginners",
      author: "David Park",
      replies: 45,
      views: 892,
      category: "Book Recommendations",
      timestamp: "6 hours ago"
    },
    {
      id: 3,
      title: "New chapter upload feature feedback",
      author: "Lisa Rodriguez",
      replies: 12,
      views: 156,
      category: "Technical Support",
      timestamp: "1 day ago"
    }
  ];

  const recentPosts = [
    {
      id: 1,
      title: "Tips for writing compelling dialogue",
      content: "I've been struggling with making my character conversations feel natural. Any advice from experienced authors?",
      author: "Alex Thompson",
      avatar: null,
      category: "Author Support",
      replies: 8,
      likes: 15,
      timestamp: "2 hours ago"
    },
    {
      id: 2,
      title: "Looking for beta readers for my mystery novel",
      content: "I've finished my first mystery novel and would love some feedback before publication. It's about 80k words...",
      author: "Jennifer Lee",
      avatar: null,
      category: "Author Support",
      replies: 5,
      likes: 12,
      timestamp: "4 hours ago"
    },
    {
      id: 3,
      title: "Favorite reading spots and why",
      content: "Where do you love to read? I'm always looking for new cozy spots to dive into a good book.",
      author: "Mark Davis",
      avatar: null,
      category: "General Discussion",
      replies: 18,
      likes: 31,
      timestamp: "6 hours ago"
    }
  ];

  return (
    <div className="min-h-screen bg-literary pt-20 lg:pt-16">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Enhanced Header with Literary Glassmorphic Styling */}
        <div className="text-center mb-12 content-reveal">
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className="w-12 h-12 glass-widget bg-gradient-to-br from-cyan-100/80 to-cyan-200/60 rounded-xl shadow-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-cyan-600" />
            </div>
            <h1 className="font-display text-4xl font-bold text-primary-amber">Discussion Forums</h1>
          </div>
          <p className="font-body text-lg text-text-secondary max-w-2xl mx-auto">
            Connect with readers, authors, and book enthusiasts from around the world
          </p>
        </div>

        {/* Enhanced Search and Actions with Glassmorphic Styling */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
            <Input
              placeholder="Search topics, posts, or users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-card pl-10 font-body"
            />
          </div>
          <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
            <DialogTrigger asChild>
              <Button disabled={!isAuthenticated} className="glass-button touch-target font-body font-semibold w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Join Discussion
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Forum Post</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="book-select">Select Book</Label>
                  <Select value={selectedBookId?.toString() || ""} onValueChange={(value) => setSelectedBookId(parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a book to discuss" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.isArray(userBooks) && userBooks.map((book: any) => (
                        <SelectItem key={book.id} value={book.id.toString()}>
                          {book.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="post-title">Title</Label>
                  <Input
                    id="post-title"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    placeholder="Enter post title..."
                  />
                </div>
                <div>
                  <Label htmlFor="post-content">Content</Label>
                  <Textarea
                    id="post-content"
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="What would you like to discuss?"
                    rows={6}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setIsCreatePostOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreatePost}
                    disabled={createPostMutation.isPending}
                  >
                    {createPostMutation.isPending ? "Creating..." : "Create Post"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="categories" className="space-y-8">
          <TabsList className="glass-card grid w-full grid-cols-2 md:grid-cols-4 gap-1">
            <TabsTrigger value="categories" className="font-body text-xs md:text-sm touch-target">Categories</TabsTrigger>
            <TabsTrigger value="trending" className="font-body text-xs md:text-sm touch-target">Trending</TabsTrigger>
            <TabsTrigger value="recent" className="font-body text-xs md:text-sm touch-target">Recent Posts</TabsTrigger>
            <TabsTrigger value="my-posts" className="font-body text-xs md:text-sm touch-target">My Posts</TabsTrigger>
          </TabsList>

          {/* Enhanced Categories with Glassmorphic Styling */}
          <TabsContent value="categories">
            <div className="grid md:grid-cols-2 gap-6">
              {forumCategories.map((category) => (
                <Card key={category.id} className="glass-card group hover:glass-hover-effect content-reveal swipeable cursor-pointer">
                  <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
                  <CardHeader className="relative z-10">
                    <CardTitle className="font-display flex items-center justify-between text-primary-amber">
                      <span>{category.name}</span>
                      <Badge variant="secondary" className="glass-widget bg-primary-amber/20 text-primary-amber border-primary-amber/30 font-body">
                        {category.postCount} posts
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <p className="font-body text-text-secondary mb-4">
                      {category.description}
                    </p>
                    <div className="flex items-center justify-between text-sm text-text-secondary font-body">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          {category.memberCount}
                        </span>
                      </div>
                      <div>
                        Latest: {category.latestPost.timestamp}
                      </div>
                    </div>
                    <div className="mt-3 glass-widget p-3 rounded-lg">
                      <p className="font-body text-sm font-medium text-text-primary">{category.latestPost.title}</p>
                      <p className="font-body text-xs text-text-secondary">
                        by {category.latestPost.author}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Trending */}
          <TabsContent value="trending">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                  <span>Trending Topics</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {trendingTopics.map((topic, index) => (
                    <div key={topic.id} className="flex items-start space-x-3 p-3 md:p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                      <div className="flex-shrink-0 w-6 h-6 md:w-8 md:h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs md:text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1 text-sm md:text-base truncate">
                          {topic.title}
                        </h3>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-1 sm:space-y-0 text-xs md:text-sm text-gray-500 dark:text-gray-400">
                          <span className="truncate">by {topic.author}</span>
                          <div className="flex items-center space-x-2 sm:space-x-4">
                            <span>{topic.replies} replies</span>
                            <span>{topic.views} views</span>
                            <Badge variant="outline" className="text-xs">
                              {topic.category}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                        {topic.timestamp}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Recent Posts */}
          <TabsContent value="recent">
            {postsLoading ? (
              <div className="space-y-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6 space-y-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-48" />
                          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : forumPosts.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No forum posts yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Start the conversation by creating the first post.
                  </p>
                  {isAuthenticated && (
                    <Button onClick={() => setIsCreatePostOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Post
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {forumPosts.map((post: any) => (
                  <Card key={post.id} className="glass-card group hover:glass-hover-effect content-reveal swipeable cursor-pointer">
                    <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
                    <CardHeader className="relative z-10">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <Avatar className="glass-widget">
                            <AvatarImage src={post.user?.profileImageUrl || undefined} />
                            <AvatarFallback className="bg-primary-amber/20 text-primary-amber font-body font-semibold">
                              {post.user?.firstName && post.user?.lastName
                                ? `${post.user.firstName[0]}${post.user.lastName[0]}`
                                : post.user?.email?.[0] || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="font-display text-lg text-primary-amber">{post.title}</CardTitle>
                            <div className="flex items-center space-x-2 text-sm text-text-secondary font-body">
                              <span>by {post.user?.firstName && post.user?.lastName
                                ? `${post.user.firstName} ${post.user.lastName}`
                                : post.user?.email || "Unknown"}</span>
                              <span>•</span>
                              <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="relative z-10">
                      <p className="font-body text-text-primary mb-4">
                        {post.content}
                      </p>
                      <div className="flex items-center space-x-6 text-sm text-text-secondary font-body">
                        <div className="flex items-center space-x-1">
                          <MessageSquare className="h-4 w-4" />
                          <span>{post.replyCount || 0} replies</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="glass-button flex items-center space-x-1 text-text-secondary hover:text-red-500 touch-target"
                          onClick={() => likePostMutation.mutate(post.id)}
                          disabled={!isAuthenticated}
                        >
                          <Heart className="h-4 w-4" />
                          <span>{post.likes || 0} likes</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* My Posts */}
          <TabsContent value="my-posts">
            <Card>
              <CardContent className="text-center py-12">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No posts yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Start engaging with the community by creating your first post.
                </p>
                <Button>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Create Your First Post
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Community Stats */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle>Community Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600 mb-1">2,847</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Members</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600 mb-1">4,471</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Posts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600 mb-1">156</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Active Today</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600 mb-1">23</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">New This Week</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}