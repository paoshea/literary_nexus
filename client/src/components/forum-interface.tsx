import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { 
  MessageSquare, 
  Plus,
  Heart,
  Reply,
  User,
  BookOpen,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Pin,
  Lock,
  Search,
  Filter,
  TrendingUp,
  Clock,
  Users
} from "lucide-react";

interface ForumPost {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  bookId: number;
  category: string;
  isPinned: boolean;
  isLocked: boolean;
  upvotes: number;
  downvotes: number;
  userVote?: 'up' | 'down' | null;
  user: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    profileImageUrl?: string;
  };
  replyCount: number;
  book?: {
    id: number;
    title: string;
  };
  tags?: string[];
}

interface ForumReply {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    profileImageUrl?: string;
  };
}

interface CreatePostForm {
  title: string;
  content: string;
  bookId: number;
}

interface Book {
  id: number;
  title: string;
}

interface CreateReplyForm {
  content: string;
  postId: number;
}

interface ForumInterfaceProps {
  bookId?: number;
  showBookSelection?: boolean;
  hideHeader?: boolean;
}

export function ForumInterface({ bookId, showBookSelection = false, hideHeader = false }: ForumInterfaceProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<number | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [activeTab, setActiveTab] = useState("discussions");

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "general", label: "General Discussion" },
    { value: "plot", label: "Plot & Story" },
    { value: "characters", label: "Characters" },
    { value: "themes", label: "Themes & Analysis" },
    { value: "recommendations", label: "Recommendations" },
    { value: "author", label: "Author Discussion" },
    { value: "spoilers", label: "Spoilers" }
  ];

  // Get user's books for post creation
  const { data: userBooks = [] } = useQuery<Book[]>({
    queryKey: ["/api/user/books"],
    enabled: showBookSelection,
    queryFn: () => apiRequest<Book[]>("GET", "/api/user/books"),
  });

  // Get forum posts
  const { data: forumPosts = [], isLoading: postsLoading } = useQuery<ForumPost[]>({
    queryKey: ["/api/forum/posts", bookId],
    queryFn: () => {
      const url = bookId ? `/api/forum/posts?bookId=${bookId}` : "/api/forum/posts";
      return apiRequest<ForumPost[]>("GET", url);
    },
  });

  // Get replies for selected post
  const { data: postReplies = [] } = useQuery<ForumReply[]>({
    queryKey: ["/api/forum/replies", selectedPost],
    enabled: !!selectedPost,
    queryFn: () => {
      return apiRequest<ForumReply[]>("GET", `/api/forum/posts/${selectedPost}/replies`);
    },
  });

  const createPostMutation = useMutation({
    mutationFn: (postData: CreatePostForm) => 
      apiRequest("POST", "/api/forum/posts", postData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
      setIsCreatePostOpen(false);
      toast({
        title: "Post Created",
        description: "Your discussion post has been published.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create post",
        variant: "destructive",
      });
    },
  });

  const createReplyMutation = useMutation({
    mutationFn: (replyData: CreateReplyForm) =>
      apiRequest("POST", "/api/forum/replies", replyData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/replies", selectedPost] });
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
      setReplyContent("");
      toast({
        title: "Reply Posted",
        description: "Your reply has been added to the discussion.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to post reply",
        variant: "destructive",
      });
    },
  });

  const votePostMutation = useMutation({
    mutationFn: ({ postId, voteType }: { postId: number; voteType: 'up' | 'down' }) =>
      apiRequest("POST", `/api/forum/posts/${postId}/vote`, { voteType }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
    },
  });

  const moderatePostMutation = useMutation({
    mutationFn: ({ postId, action }: { postId: number; action: 'pin' | 'lock' | 'report' }) =>
      apiRequest("POST", `/api/forum/posts/${postId}/moderate`, { action }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/posts"] });
      toast({
        title: "Action Completed",
        description: "Post has been moderated successfully.",
      });
    },
  });

  const handleCreatePost = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const postData: CreatePostForm = {
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      bookId: bookId || parseInt(formData.get("bookId") as string),
    };

    createPostMutation.mutate(postData);
  };

  const handleCreateReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !replyContent.trim()) return;

    createReplyMutation.mutate({
      content: replyContent,
      postId: selectedPost,
    });
  };

  const getUserDisplayName = (user: any) => {
    if (user.firstName || user.lastName) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim();
    }
    return user.email.split("@")[0];
  };

  const getUserInitials = (user: any) => {
    if (user.firstName || user.lastName) {
      return `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`;
    }
    return user.email[0].toUpperCase();
  };

  if (postsLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    );
  }

  // Filter posts based on search and category
  const filteredPosts = forumPosts.filter((post: any) => {
    const matchesSearch = !searchTerm || 
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Sort posts
  const sortedPosts = [...filteredPosts].sort((a: any, b: any) => {
    switch (sortBy) {
      case "recent":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case "popular":
        return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes);
      case "mostReplies":
        return b.replyCount - a.replyCount;
      default:
        return 0;
    }
  });

  return (
    <div className="space-y-6">
      {!hideHeader && (
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {bookId ? "Book Discussion" : "Community Forum"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Join the conversation with fellow readers and authors
            </p>
          </div>
          
          <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create Discussion Post</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Post Title</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="What would you like to discuss?"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select name="category" defaultValue="general">
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.slice(1).map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {showBookSelection && (
                  <div className="space-y-2">
                    <Label htmlFor="bookId">Related Book</Label>
                    <select
                      id="bookId"
                      name="bookId"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                      required
                    >
                      <option value="">Select a book</option>
                      {(userBooks as any[]).map((book: any) => (
                        <option key={book.id} value={book.id}>
                          {book.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    name="content"
                    placeholder="Share your thoughts, questions, or insights..."
                    rows={4}
                    required
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <Button type="button" variant="outline" onClick={() => setIsCreatePostOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createPostMutation.isPending}>
                    {createPostMutation.isPending ? "Creating..." : "Create Post"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}
      
      {hideHeader && (
        <div className="flex justify-end">
          <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create Discussion Post</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Post Title</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="What would you like to discuss?"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select name="category" defaultValue="general">
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.slice(1).map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {showBookSelection && (
                  <div className="space-y-2">
                    <Label htmlFor="bookId">Related Book</Label>
                    <select
                      id="bookId"
                      name="bookId"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                      required
                    >
                      <option value="">Select a book</option>
                      {(userBooks as any[]).map((book: any) => (
                        <option key={book.id} value={book.id}>
                          {book.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    name="content"
                    placeholder="Share your thoughts, questions, or insights..."
                    rows={4}
                    required
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <Button type="button" variant="outline" onClick={() => setIsCreatePostOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createPostMutation.isPending}>
                    {createPostMutation.isPending ? "Creating..." : "Create Post"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Search and Filter Controls */}
      <div className="space-y-3 lg:space-y-0 lg:flex lg:items-center lg:justify-between bg-gray-50 dark:bg-gray-800 p-3 sm:p-4 rounded-lg">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 flex-1">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search discussions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-9 sm:h-10"
            />
          </div>
          
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full sm:w-48 h-9 sm:h-10">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  <span className="text-sm">{category.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-36 h-9 sm:h-10">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Recent</span>
                </div>
              </SelectItem>
              <SelectItem value="popular">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm">Popular</span>
                </div>
              </SelectItem>
              <SelectItem value="mostReplies">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span className="text-sm sm:hidden">Replies</span>
                  <span className="text-sm hidden sm:inline">Most Replies</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Summary */}
      {searchTerm || selectedCategory !== "all" ? (
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Found {filteredPosts.length} discussion{filteredPosts.length !== 1 ? 's' : ''}
          {searchTerm && ` matching "${searchTerm}"`}
          {selectedCategory !== "all" && ` in ${categories.find(c => c.value === selectedCategory)?.label}`}
        </div>
      ) : null}

      {sortedPosts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No Discussions Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Be the first to start a conversation about this book.
            </p>
            <Button onClick={() => setIsCreatePostOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Start Discussion
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {sortedPosts.map((post: ForumPost) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-2 sm:space-x-3 flex-1">
                    <Avatar className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0">
                      <AvatarImage src={post.user.profileImageUrl} />
                      <AvatarFallback className="bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300 text-xs sm:text-sm">
                        {getUserInitials(post.user)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-1 sm:gap-2 mb-1 sm:mb-2 flex-wrap">
                        {post.isPinned && (
                          <Badge variant="secondary" className="text-xs h-5">
                            <Pin className="w-3 h-3 mr-1" />
                            <span className="hidden sm:inline">Pinned</span>
                          </Badge>
                        )}
                        {post.isLocked && (
                          <Badge variant="outline" className="text-xs h-5">
                            <Lock className="w-3 h-3 mr-1" />
                            <span className="hidden sm:inline">Locked</span>
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-xs h-5">
                          <span className="truncate">
                            {categories.find(c => c.value === post.category)?.label || post.category}
                          </span>
                        </Badge>
                      </div>
                      <CardTitle className="text-base sm:text-lg cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 line-clamp-2 leading-tight"
                        onClick={() => setSelectedPost(post.id)}>
                        {post.title}
                      </CardTitle>
                      <div className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
                        <span className="truncate">{getUserDisplayName(post.user)}</span>
                        <span>•</span>
                        <span className="truncate">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                        {post.book && (
                          <>
                            <span className="hidden sm:inline">•</span>
                            <div className="hidden sm:flex items-center">
                              <BookOpen className="w-3 h-3 mr-1" />
                              <span className="truncate">{post.book.title}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0 p-3 sm:p-6">
                <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3">
                  {post.content}
                </p>
                
                {/* Mobile-first action layout */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                  <div className="flex items-center justify-between sm:justify-start">
                    {/* Voting Controls */}
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => votePostMutation.mutate({ postId: post.id, voteType: 'up' })}
                        className={`h-8 px-2 sm:px-3 text-xs sm:text-sm ${
                          post.userVote === 'up' 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-gray-600 hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        <span className="hidden xs:inline">{post.upvotes}</span>
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => votePostMutation.mutate({ postId: post.id, voteType: 'down' })}
                        className={`h-8 px-2 sm:px-3 text-xs sm:text-sm ${
                          post.userVote === 'down' 
                            ? 'text-red-600 dark:text-red-400' 
                            : 'text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400'
                        }`}
                      >
                        <ThumbsDown className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        <span className="hidden xs:inline">{post.downvotes}</span>
                      </Button>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPost(post.id)}
                      className="h-8 px-2 sm:px-3 text-xs sm:text-sm text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
                    >
                      <Reply className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                      <span className="hidden xs:inline">Reply</span>
                      <span className="ml-1">({post.replyCount})</span>
                    </Button>

                    {/* Compact action buttons for mobile */}
                    <div className="flex items-center space-x-1">
                      {/* Moderation Actions */}
                      {user?.isPlatformAdmin && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => moderatePostMutation.mutate({ postId: post.id, action: 'pin' })}
                            className="h-8 w-8 p-0 sm:px-3 sm:w-auto text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
                          >
                            <Pin className="w-3 h-3 sm:w-4 sm:h-4" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => moderatePostMutation.mutate({ postId: post.id, action: 'lock' })}
                            className="h-8 w-8 p-0 sm:px-3 sm:w-auto text-gray-600 hover:text-orange-600 dark:text-gray-400 dark:hover:text-orange-400"
                          >
                            <Lock className="w-3 h-3 sm:w-4 sm:h-4" />
                          </Button>
                        </>
                      )}

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moderatePostMutation.mutate({ postId: post.id, action: 'report' })}
                        className="h-8 w-8 p-0 sm:px-3 sm:w-auto text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                      >
                        <Flag className="w-3 h-3 sm:w-4 sm:h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedPost(post.id)}
                    className="h-8 text-xs sm:text-sm w-full sm:w-auto"
                  >
                    <span className="sm:hidden">View</span>
                    <span className="hidden sm:inline">View Discussion</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Post Detail Dialog */}
      {selectedPost && (
        <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {forumPosts.find((p: any) => p.id === selectedPost)?.title}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* Original Post */}
              {forumPosts.find((p: any) => p.id === selectedPost) && (() => {
                const post = forumPosts.find((p: any) => p.id === selectedPost)!;
                return (
                  <div className="border-b pb-4">
                    <div className="flex items-start space-x-3 mb-3">
                      <Avatar>
                        <AvatarImage src={post.user.profileImageUrl} />
                        <AvatarFallback className="bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
                          {getUserInitials(post.user)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{getUserDisplayName(post.user)}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {post.content}
                    </p>
                  </div>
                );
              })()}

              {/* Replies */}
              <div className="space-y-4">
                {postReplies.map((reply: ForumReply) => (
                  <div key={reply.id} className="flex items-start space-x-3 pl-4 border-l-2 border-gray-200 dark:border-gray-700">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={reply.user.profileImageUrl} />
                      <AvatarFallback className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-xs">
                        {getUserInitials(reply.user)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-sm">{getUserDisplayName(reply.user)}</span>
                        <span className="text-xs text-gray-600 dark:text-gray-400">
                          {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {reply.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Form */}
              <form onSubmit={handleCreateReply} className="space-y-3 pt-4 border-t">
                <Textarea
                  placeholder="Add your reply..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={3}
                  required
                />
                <div className="flex justify-end">
                  <Button type="submit" disabled={createReplyMutation.isPending || !replyContent.trim()}>
                    {createReplyMutation.isPending ? "Posting..." : "Post Reply"}
                  </Button>
                </div>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}