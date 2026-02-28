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
import { Search, MessageSquare, Users, BookOpen, Heart, Reply, Plus, ChevronDown, ChevronUp, Send, Loader2 } from "lucide-react";

function PostReplies({ postId, isAuthenticated }: { postId: number; isAuthenticated: boolean }) {
  const [replyContent, setReplyContent] = useState("");
  const { toast } = useToast();

  const { data: replies = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/forum/posts", postId, "replies"],
    queryFn: async () => {
      const res = await fetch(`/api/forum/posts/${postId}/replies`);
      if (!res.ok) return [];
      return res.json();
    },
  });

  const replyMutation = useMutation({
    mutationFn: (content: string) =>
      apiRequest("POST", `/api/forum/posts/${postId}/replies`, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts", postId, "replies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
      setReplyContent("");
      toast({ title: "Reply posted", description: "Your reply has been added to the discussion." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to post reply.", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="pl-4 border-l-2 border-gray-100 dark:border-gray-800 mt-4 space-y-3">
        {[1, 2].map(i => (
          <div key={i} className="animate-pulse flex gap-3">
            <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24" />
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-4 pl-4 border-l-2 border-gray-100 dark:border-gray-800 space-y-3">
      {replies.length === 0 && (
        <p className="text-sm text-gray-500 italic">No replies yet. Be the first to respond!</p>
      )}
      {replies.map((reply: any) => (
        <div key={reply.id} className="flex gap-3">
          <Avatar className="w-7 h-7 flex-shrink-0">
            <AvatarImage src={reply.author?.profileImageUrl || reply.user?.profileImageUrl || undefined} />
            <AvatarFallback className="text-xs bg-primary-amber/10 text-primary-amber">
              {(reply.author?.displayName || reply.user?.firstName || "U")[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                {reply.author?.displayName || (reply.user?.firstName && reply.user?.lastName ? `${reply.user.firstName} ${reply.user.lastName}` : reply.user?.email?.split('@')[0]) || "Anonymous"}
              </span>
              {reply.isAcceptedAnswer && (
                <Badge className="text-xs bg-green-100 text-green-700 border-green-200">Best Answer</Badge>
              )}
              <span className="text-xs text-gray-400">
                {reply.createdAt ? formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true }) : ""}
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 break-words">{reply.content}</p>
            {(reply.likeCount ?? 0) > 0 && (
              <span className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                <Heart className="w-3 h-3" /> {reply.likeCount}
              </span>
            )}
          </div>
        </div>
      ))}

      {isAuthenticated && (
        <div className="flex gap-2 pt-2">
          <Textarea
            placeholder="Write a reply..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            className="text-sm resize-none min-h-[60px]"
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey && replyContent.trim()) {
                replyMutation.mutate(replyContent.trim());
              }
            }}
          />
          <Button
            size="sm"
            className="self-end"
            disabled={!replyContent.trim() || replyMutation.isPending}
            onClick={() => replyMutation.mutate(replyContent.trim())}
          >
            {replyMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      )}
    </div>
  );
}

export default function CommunityForum() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [expandedPosts, setExpandedPosts] = useState<Set<number>>(new Set());
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: userBooks = [] } = useQuery({
    queryKey: ["/api/author/books"],
    enabled: isAuthenticated,
  });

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

  const createPostMutation = useMutation({
    mutationFn: (data: { title: string; content: string; bookId: number }) =>
      apiRequest("POST", "/api/forum/posts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
      setIsCreatePostOpen(false);
      setNewPostTitle("");
      setNewPostContent("");
      setSelectedBookId(null);
      toast({ title: "Post created", description: "Your forum post has been published." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create post.", variant: "destructive" });
    },
  });

  const likePostMutation = useMutation({
    mutationFn: (postId: number) => apiRequest("POST", `/api/forum/posts/${postId}/like`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] }),
  });

  const handleCreatePost = () => {
    if (!selectedBookId || !newPostTitle.trim() || !newPostContent.trim()) {
      toast({ title: "Missing information", description: "Please fill in all fields and select a book.", variant: "destructive" });
      return;
    }
    createPostMutation.mutate({ title: newPostTitle, content: newPostContent, bookId: selectedBookId });
  };

  const toggleExpanded = (postId: number) => {
    setExpandedPosts(prev => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
  };

  const { data: forumStats } = useQuery<any>({ queryKey: ["/api/forum/stats"] });

  return (
    <div className="min-h-screen bg-literary pt-20 lg:pt-16">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-10 content-reveal">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div className="w-12 h-12 glass-widget bg-gradient-to-br from-cyan-100/80 to-cyan-200/60 rounded-xl shadow-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-cyan-600" />
            </div>
            <h1 className="font-display text-4xl font-bold text-primary-amber">Discussion Forums</h1>
          </div>
          <p className="font-body text-lg text-text-secondary max-w-2xl mx-auto">
            Connect with readers, authors, and book enthusiasts from around the world
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-secondary" />
            <Input
              placeholder="Search topics or posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-card pl-10 font-body"
            />
          </div>
          <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
            <DialogTrigger asChild>
              <Button disabled={!isAuthenticated} className="glass-button touch-target font-body font-semibold w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                New Post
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
                        <SelectItem key={book.id} value={book.id.toString()}>{book.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="post-title">Title</Label>
                  <Input id="post-title" value={newPostTitle} onChange={(e) => setNewPostTitle(e.target.value)} placeholder="Enter post title..." />
                </div>
                <div>
                  <Label htmlFor="post-content">Content</Label>
                  <Textarea id="post-content" value={newPostContent} onChange={(e) => setNewPostContent(e.target.value)} placeholder="What would you like to discuss?" rows={5} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsCreatePostOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreatePost} disabled={createPostMutation.isPending}>
                    {createPostMutation.isPending ? "Creating..." : "Create Post"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="recent">
          <TabsList className="mb-6">
            <TabsTrigger value="recent">Recent Posts</TabsTrigger>
            <TabsTrigger value="trending">Trending</TabsTrigger>
          </TabsList>

          <TabsContent value="recent">
            {postsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-48" />
                          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32" />
                        </div>
                      </div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : forumPosts.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No forum posts yet</h3>
                  <p className="text-gray-500 mb-6">Start the conversation by creating the first post.</p>
                  {isAuthenticated && (
                    <Button onClick={() => setIsCreatePostOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />Create First Post
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {(forumPosts as any[]).map((post: any) => {
                  const isExpanded = expandedPosts.has(post.id);
                  return (
                    <Card key={post.id} className="glass-card">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start space-x-3 min-w-0">
                            <Avatar className="glass-widget flex-shrink-0">
                              <AvatarImage src={post.user?.profileImageUrl || undefined} />
                              <AvatarFallback className="bg-primary-amber/20 text-primary-amber font-semibold">
                                {post.user?.firstName ? post.user.firstName[0] : (post.user?.email?.[0] || "U")}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <CardTitle className="font-display text-lg text-primary-amber line-clamp-2">{post.title}</CardTitle>
                              <div className="flex items-center gap-2 text-sm text-text-secondary mt-1">
                                <span>{post.user?.firstName && post.user?.lastName ? `${post.user.firstName} ${post.user.lastName}` : post.user?.email || "Unknown"}</span>
                                <span>·</span>
                                <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-text-primary mb-4 text-sm leading-relaxed">{post.content}</p>
                        <div className="flex items-center gap-4 text-sm text-text-secondary">
                          <button
                            className="flex items-center gap-1 hover:text-blue-500 transition-colors"
                            onClick={() => toggleExpanded(post.id)}
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            <MessageSquare className="h-4 w-4" />
                            <span>{post.replyCount || 0} {post.replyCount === 1 ? "reply" : "replies"}</span>
                          </button>
                          <button
                            className="flex items-center gap-1 hover:text-red-500 transition-colors disabled:opacity-50"
                            onClick={() => isAuthenticated && likePostMutation.mutate(post.id)}
                            disabled={!isAuthenticated}
                          >
                            <Heart className="h-4 w-4" />
                            <span>{post.likes || post.likeCount || 0}</span>
                          </button>
                          {isAuthenticated && (
                            <button
                              className="flex items-center gap-1 hover:text-green-500 transition-colors"
                              onClick={() => toggleExpanded(post.id)}
                            >
                              <Reply className="h-4 w-4" />
                              <span>Reply</span>
                            </button>
                          )}
                        </div>

                        {isExpanded && (
                          <PostReplies postId={post.id} isAuthenticated={isAuthenticated} />
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="trending">
            {postsLoading ? (
              <div className="space-y-4">
                {[1, 2].map(i => <Card key={i} className="animate-pulse h-24" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {(forumPosts as any[])
                  .slice()
                  .sort((a: any, b: any) => (b.likes || b.likeCount || 0) + (b.replyCount || 0) - ((a.likes || a.likeCount || 0) + (a.replyCount || 0)))
                  .slice(0, 10)
                  .map((post: any) => {
                    const isExpanded = expandedPosts.has(post.id);
                    return (
                      <Card key={post.id} className="glass-card">
                        <CardContent className="p-5">
                          <div className="flex items-start gap-3">
                            <Avatar className="w-9 h-9 flex-shrink-0">
                              <AvatarImage src={post.user?.profileImageUrl || undefined} />
                              <AvatarFallback className="bg-primary-amber/20 text-primary-amber text-sm">
                                {post.user?.firstName?.[0] || "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-primary-amber line-clamp-1">{post.title}</h3>
                              <p className="text-sm text-text-secondary line-clamp-2 mt-1">{post.content}</p>
                              <div className="flex items-center gap-3 mt-2 text-xs text-text-secondary">
                                <button className="flex items-center gap-1 hover:text-blue-500" onClick={() => toggleExpanded(post.id)}>
                                  <MessageSquare className="h-3 w-3" />{post.replyCount || 0}
                                </button>
                                <span className="flex items-center gap-1">
                                  <Heart className="h-3 w-3" />{post.likes || post.likeCount || 0}
                                </span>
                              </div>
                            </div>
                          </div>
                          {isExpanded && (
                            <div className="mt-3">
                              <PostReplies postId={post.id} isAuthenticated={isAuthenticated} />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <Card className="mt-10">
          <CardHeader>
            <CardTitle>Community Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{forumStats?.totalUsers?.toLocaleString() ?? "—"}</div>
                <div className="text-sm text-gray-500">Members</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{forumStats?.totalPosts?.toLocaleString() ?? "—"}</div>
                <div className="text-sm text-gray-500">Total Posts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">{forumStats?.activeToday?.toLocaleString() ?? "—"}</div>
                <div className="text-sm text-gray-500">Active Today</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">{forumStats?.newThisWeek?.toLocaleString() ?? "—"}</div>
                <div className="text-sm text-gray-500">New This Week</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
