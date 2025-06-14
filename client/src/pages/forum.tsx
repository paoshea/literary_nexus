import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, MessageSquare, Heart, Reply, Pin, Clock, Eye, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";

// Safe date formatting function to handle invalid dates
const safeFormatDistanceToNow = (dateString: string | null | undefined): string => {
  if (!dateString) return 'unknown time';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'unknown time';
    return formatDistanceToNow(date);
  } catch (error) {
    return 'unknown time';
  }
};

interface ForumPost {
  id: number;
  title: string;
  content: string;
  authorId: string;
  author: {
    id: string;
    email?: string;
    profileImageUrl?: string;
  };
  category: string;
  type: 'discussion' | 'question' | 'announcement' | 'showcase';
  status: 'published' | 'locked' | 'pinned';
  isPinned: boolean;
  isLocked: boolean;
  viewCount: number;
  replyCount: number;
  likeCount: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string;
}

interface ForumReply {
  id: number;
  postId: number;
  authorId: string;
  author: {
    id: string;
    email?: string;
    profileImageUrl?: string;
  };
  content: string;
  isAcceptedAnswer: boolean;
  likeCount: number;
  level: number;
  parentReplyId?: number;
  createdAt: string;
  updatedAt: string;
}

export default function Forum() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [showCreatePost, setShowCreatePost] = useState(false);

  // Fetch forum posts
  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ['/api/forum/posts', { category: selectedCategory, search: searchQuery, sort: sortBy }],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/forum/posts?category=${selectedCategory}&search=${encodeURIComponent(searchQuery)}&sort=${sortBy}`);
      return response.json();
    },
  });

  // Fetch post replies when a post is selected
  const { data: replies } = useQuery({
    queryKey: ['/api/forum/replies', selectedPost?.id],
    queryFn: async () => {
      if (!selectedPost) return [];
      const response = await apiRequest('GET', `/api/forum/posts/${selectedPost.id}/replies`);
      return response.json();
    },
    enabled: !!selectedPost,
  });

  // Forum categories
  const categories = [
    { id: 'all', name: 'All Discussions', icon: MessageSquare, color: 'bg-blue-500' },
    { id: 'general', name: 'General Writing', icon: MessageSquare, color: 'bg-green-500' },
    { id: 'feedback', name: 'Feedback & Reviews', icon: Heart, color: 'bg-pink-500' },
    { id: 'showcase', name: 'Showcase Your Work', icon: Eye, color: 'bg-purple-500' },
    { id: 'questions', name: 'Q&A', icon: Reply, color: 'bg-orange-500' },
    { id: 'announcements', name: 'Announcements', icon: Pin, color: 'bg-red-500' },
  ];

  // Like post mutation
  const likePostMutation = useMutation({
    mutationFn: (postId: number) => apiRequest('POST', `/api/forum/posts/${postId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum/posts'] });
      toast({ title: "Post liked!", description: "Thank you for your feedback." });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to like post", 
        variant: "destructive" 
      });
    },
  });

  // Like reply mutation
  const likeReplyMutation = useMutation({
    mutationFn: (replyId: number) => apiRequest('POST', `/api/forum/replies/${replyId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forum/replies'] });
      toast({ title: "Reply liked!", description: "Thank you for your feedback." });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to like reply", 
        variant: "destructive" 
      });
    },
  });

  const handlePostClick = (post: ForumPost) => {
    setSelectedPost(post);
    // Track post view
    apiRequest('POST', `/api/forum/posts/${post.id}/view`).catch(() => {});
  };

  const handleLikePost = (postId: number) => {
    likePostMutation.mutate(postId);
  };

  const handleLikeReply = (replyId: number) => {
    likeReplyMutation.mutate(replyId);
  };

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'question': return Reply;
      case 'announcement': return Pin;
      case 'showcase': return Eye;
      default: return MessageSquare;
    }
  };

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'question': return 'bg-orange-100 text-orange-800';
      case 'announcement': return 'bg-red-100 text-red-800';
      case 'showcase': return 'bg-purple-100 text-purple-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  if (selectedPost) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto p-6">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={() => setSelectedPost(null)}
            className="mb-4"
          >
            ← Back to Forum
          </Button>

          {/* Post Header */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={getPostTypeColor(selectedPost.type)}>
                      {selectedPost.type}
                    </Badge>
                    {selectedPost.isPinned && (
                      <Badge variant="secondary">
                        <Pin className="w-3 h-3 mr-1" />
                        Pinned
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-2xl mb-2">{selectedPost.title}</CardTitle>
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6">
                        <AvatarImage src={selectedPost.author?.profileImageUrl} />
                        <AvatarFallback>{selectedPost.author?.email?.charAt(0)?.toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <span>{selectedPost.author?.email || 'Anonymous User'}</span>
                    </div>
                    <span>•</span>
                    <span>{safeFormatDistanceToNow(selectedPost.createdAt)} ago</span>
                    <span>•</span>
                    <span>{selectedPost.viewCount} views</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose dark:prose-invert max-w-none mb-4">
                <p>{selectedPost.content}</p>
              </div>
              
              {/* Post Actions */}
              <div className="flex items-center gap-4 pt-4 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLikePost(selectedPost.id)}
                  disabled={likePostMutation.isPending}
                >
                  <Heart className="w-4 h-4 mr-1" />
                  {selectedPost.likeCount}
                </Button>
                <Button variant="ghost" size="sm">
                  <Reply className="w-4 h-4 mr-1" />
                  Reply
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Replies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Replies ({selectedPost.replyCount})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {replies && replies.length > 0 ? (
                <div className="space-y-4">
                  {replies.map((reply: ForumReply) => (
                    <div key={reply.id} className="border-l-2 border-gray-200 dark:border-gray-700 pl-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={reply.author?.profileImageUrl} />
                            <AvatarFallback>{reply.author?.email?.charAt(0)?.toUpperCase() || 'U'}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{reply.author?.email || 'Anonymous User'}</span>
                          <span className="text-sm text-gray-500">
                            {safeFormatDistanceToNow(reply.createdAt)} ago
                          </span>
                          {reply.isAcceptedAnswer && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              ✓ Accepted Answer
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="prose dark:prose-invert prose-sm mb-2">
                        <p>{reply.content}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLikeReply(reply.id)}
                          disabled={likeReplyMutation.isPending}
                        >
                          <Heart className="w-3 h-3 mr-1" />
                          {reply.likeCount}
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Reply className="w-3 h-3 mr-1" />
                          Reply
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No replies yet. Be the first to comment!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Community Forum</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Connect with writers, share ideas, and get feedback on your work
            </p>
          </div>
          <Button onClick={() => setShowCreatePost(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Post
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search discussions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recent</SelectItem>
              <SelectItem value="popular">Popular</SelectItem>
              <SelectItem value="replies">Most Replies</SelectItem>
              <SelectItem value="likes">Most Liked</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Categories and Posts */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid w-full grid-cols-6 mb-6">
            {categories.map((category) => (
              <TabsTrigger key={category.id} value={category.id} className="text-xs">
                <category.icon className="w-4 h-4 mr-1" />
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map((category) => (
            <TabsContent key={category.id} value={category.id}>
              {postsLoading ? (
                <div className="grid gap-4">
                  {[...Array(5)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-6">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                        <div className="flex gap-4">
                          <div className="h-3 bg-gray-200 rounded w-16"></div>
                          <div className="h-3 bg-gray-200 rounded w-16"></div>
                          <div className="h-3 bg-gray-200 rounded w-16"></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : posts && posts.length > 0 ? (
                <div className="grid gap-4">
                  {posts.map((post: ForumPost) => {
                    const PostIcon = getPostIcon(post.type);
                    return (
                      <Card 
                        key={post.id} 
                        className="hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => handlePostClick(post)}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <PostIcon className="w-4 h-4 text-gray-500" />
                                <Badge className={getPostTypeColor(post.type)}>
                                  {post.type}
                                </Badge>
                                {post.isPinned && (
                                  <Badge variant="secondary">
                                    <Pin className="w-3 h-3 mr-1" />
                                    Pinned
                                  </Badge>
                                )}
                                {post.tags?.map((tag, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                )) || []}
                              </div>
                              
                              <h3 className="text-lg font-semibold mb-2 hover:text-blue-600 dark:hover:text-blue-400">
                                {post.title}
                              </h3>
                              
                              <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                                {post.content}
                              </p>
                              
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-2">
                                  <Avatar className="w-5 h-5">
                                    <AvatarImage src={post.author?.profileImageUrl} />
                                    <AvatarFallback>{post.author?.email?.charAt(0)?.toUpperCase() || 'U'}</AvatarFallback>
                                  </Avatar>
                                  <span>{post.author?.email || 'Anonymous User'}</span>
                                </div>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {safeFormatDistanceToNow(post.lastActivityAt)} ago
                                </div>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Eye className="w-3 h-3" />
                                  {post.viewCount}
                                </div>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <MessageSquare className="w-3 h-3" />
                                  {post.replyCount}
                                </div>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Heart className="w-3 h-3" />
                                  {post.likeCount}
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-xl font-semibold mb-2">No discussions yet</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Be the first to start a conversation in this category!
                    </p>
                    <Button onClick={() => setShowCreatePost(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Create First Post
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}