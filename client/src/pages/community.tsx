import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Navbar } from "@/components/navbar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Users, 
  MessageSquare, 
  Heart, 
  Plus, 
  Pin, 
  Clock,
  BookOpen,
  Send
} from "lucide-react";

/** Types */
interface Book {
  id: number;
  title: string;
  author?: string;
  description?: string;
  category?: string;
  publishedYear?: number;
  authorUserId?: number;
}

interface ForumUser {
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
}

interface Post {
  id: number;
  bookId: number;
  title: string;
  content: string;
  createdAt: string;
  user: ForumUser;
  isPinned?: boolean;
  likes?: number;
  replyCount?: number;
}

interface ReplyItem {
  id: number;
  content: string;
  createdAt: string;
  user: ForumUser;
}

export default function Community() {
  const params = useParams();
  const { toast } = useToast();
  const bookId = params.bookId ? parseInt(params.bookId) : null;

  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [newReplyContent, setNewReplyContent] = useState("");
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  const { data: book } = useQuery<Book>({
    queryKey: ["/api/books", bookId],
    enabled: !!bookId,
  });

  const { data: posts = [], isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ["/api/forum/posts/book", bookId],
    enabled: !!bookId,
  });

  const { data: selectedPostReplies = [] } = useQuery<ReplyItem[]>({
    queryKey: ["/api/forum/posts", selectedPost?.id, "replies"],
    enabled: !!selectedPost?.id,
  });

  const createPostMutation = useMutation({
    mutationFn: (postData: { bookId: number | null; title: string; content: string }) =>
      apiRequest("POST", "/api/forum/posts", postData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts/book", bookId] });
      setNewPostTitle("");
      setNewPostContent("");
      setIsCreatePostOpen(false);
      toast({
        title: "Post created!",
        description: "Your discussion post has been published.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create post",
        variant: "destructive",
      });
    },
  });

  const createReplyMutation = useMutation({
    mutationFn: (replyData: { content: string }) => {
      if (!selectedPost) throw new Error("No post selected");
      return apiRequest("POST", `/api/forum/posts/${selectedPost.id}/replies`, replyData);
    },
    onSuccess: () => {
      if (selectedPost) {
        queryClient.invalidateQueries({ 
          queryKey: ["/api/forum/posts", selectedPost.id, "replies"] 
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts/book", bookId] });
      setNewReplyContent("");
      toast({
        title: "Reply posted!",
        description: "Your reply has been added to the discussion.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to post reply",
        variant: "destructive",
      });
    },
  });

  const likePostMutation = useMutation({
    mutationFn: (postId: number) => apiRequest("POST", `/api/forum/posts/${postId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts/book", bookId] });
      if (selectedPost) {
        queryClient.invalidateQueries({ 
          queryKey: ["/api/forum/posts", selectedPost.id] 
        });
      }
    },
  });

  const handleCreatePost = () => {
    if (!newPostTitle.trim() || !newPostContent.trim()) {
      toast({
        title: "Missing content",
        description: "Please provide both a title and content for your post.",
        variant: "destructive",
      });
      return;
    }

    createPostMutation.mutate({
      bookId,
      title: newPostTitle,
      content: newPostContent,
    });
  };

  const handleCreateReply = () => {
    if (!newReplyContent.trim()) return;
    createReplyMutation.mutate({ content: newReplyContent });
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Less than an hour ago";
    if (diffInHours < 24) return `${diffInHours} hours ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} days ago`;

    return postDate.toLocaleDateString();
  };

  if (!bookId || !book) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-neutral-900 mb-4">Book Not Found</h1>
              <p className="text-gray-600">The requested book discussion could not be found.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div className="w-16 h-20 bg-gradient-to-br from-primary to-secondary rounded flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-2">
                  {book.title}
                </h1>
                <p className="text-gray-600 mb-2">by {book.author}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span>{posts.length} discussions</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MessageSquare className="w-4 h-4" />
                    <span>
                      {posts.reduce((sum: number, post: Post) => sum + (post.replyCount || 0), 0)} replies
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center space-x-2">
                  <Plus className="w-4 h-4" />
                  <span>New Discussion</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Start a New Discussion</DialogTitle>
                  <DialogDescription>
                    Share your thoughts, questions, or insights about "{book.title}"
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Title</label>
                    <Input
                      placeholder="What would you like to discuss?"
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Content</label>
                    <Textarea
                      placeholder="Share your thoughts, questions, or insights..."
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      className="min-h-[120px]"
                    />
                  </div>
                </div>
                <DialogFooter>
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
                    {createPostMutation.isPending ? "Publishing..." : "Publish"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Discussion Posts */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5" />
                  <span>Community Discussions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {postsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex space-x-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                          <div className="flex-1">
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-16 bg-gray-200 rounded"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : posts.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-900 mb-2">
                      No discussions yet
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Be the first to start a conversation about this book!
                    </p>
                    <Button onClick={() => setIsCreatePostOpen(true)}>
                      Start Discussion
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {posts.map((post) => (
                      <div key={post.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                        <div className="flex items-start space-x-3">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={post.user.profileImageUrl || ""} />
                            <AvatarFallback>
                              {post.user.firstName?.charAt(0)}
                              {post.user.lastName?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h3 className="font-semibold text-neutral-900">{post.title}</h3>
                              {post.isPinned && (
                                <Pin className="w-4 h-4 text-amber-500" />
                              )}
                            </div>
                            <div className="flex items-center space-x-2 mb-2 text-sm text-gray-600">
                              <span>{post.user.firstName} {post.user.lastName}</span>
                              <span>•</span>
                              <div className="flex items-center space-x-1">
                                <Clock className="w-3 h-3" />
                                <span>{formatTimeAgo(post.createdAt)}</span>
                              </div>
                            </div>
                            <p className="text-gray-700 mb-3">{post.content}</p>
                            <div className="flex items-center space-x-4">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => likePostMutation.mutate(post.id)}
                                className="flex items-center space-x-1"
                              >
                                <Heart className="w-4 h-4" />
                                <span>{post.likes || 0}</span>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedPost(post)}
                                className="flex items-center space-x-1"
                              >
                                <MessageSquare className="w-4 h-4" />
                                <span>{post.replyCount || 0} replies</span>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Book Info */}
            <Card>
              <CardHeader>
                <CardTitle>About This Book</CardTitle>
              </CardHeader>
              <CardContent>
                {book.description && (
                  <p className="text-sm text-gray-600 mb-4">{book.description}</p>
                )}
                <div className="space-y-2 text-sm">
                  {book.publishedYear && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Published:</span>
                      <span className="font-medium">{book.publishedYear}</span>
                    </div>
                  )}
                  {book.category && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <Badge variant="outline">{book.category}</Badge>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Discussions:</span>
                    <span className="font-medium">{posts.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Community Guidelines */}
            <Card>
              <CardHeader>
                <CardTitle>Community Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-gray-600 space-y-2">
                <p>• Be respectful and constructive in discussions</p>
                <p>• Stay on topic and relate to the book</p>
                <p>• Share insights and ask thoughtful questions</p>
                <p>• Avoid spoilers in discussion titles</p>
                <p>• Help create a welcoming learning environment</p>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setIsCreatePostOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Start Discussion
                </Button>
                {book.authorUserId && (
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => window.location.href = `/chat/${book.authorUserId}/${book.id}`}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Message Author
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Post Detail Modal */}
        {selectedPost && (
          <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{selectedPost.title}</DialogTitle>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>by {selectedPost.user.firstName} {selectedPost.user.lastName}</span>
                  <span>•</span>
                  <span>{formatTimeAgo(selectedPost.createdAt)}</span>
                </div>
              </DialogHeader>

              <div className="space-y-6">
                <div className="prose prose-sm max-w-none">
                  <p>{selectedPost.content}</p>
                </div>

                <Separator />

                {/* Replies */}
                <div>
                  <h3 className="font-medium mb-4">
                    Replies ({selectedPostReplies.length})
                  </h3>

                  <div className="space-y-4 mb-6">
                    {selectedPostReplies.map((reply) => (
                      <div key={reply.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={reply.user.profileImageUrl || ""} />
                          <AvatarFallback>
                            {reply.user.firstName?.charAt(0)}{reply.user.lastName?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-sm">
                              {reply.user.firstName} {reply.user.lastName}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatTimeAgo(reply.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700">{reply.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reply Form */}
                  <div className="space-y-3">
                    <Textarea
                      placeholder="Add your reply..."
                      value={newReplyContent}
                      onChange={(e) => setNewReplyContent(e.target.value)}
                      className="min-h-[80px]"
                    />
                    <div className="flex justify-end">
                      <Button
                        onClick={handleCreateReply}
                        disabled={!newReplyContent.trim() || createReplyMutation.isPending}
                        size="sm"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        {createReplyMutation.isPending ? "Posting..." : "Post Reply"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
