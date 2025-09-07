import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  MessageSquare, 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  BookOpen, 
  Users, 
  Calendar,
  Trophy,
  Heart,
  Star,
  Bookmark,
  Send,
  Filter,
  TrendingUp,
  Clock,
  Award,
  Target
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface CommunityPost {
  id: number;
  userId: string;
  bookId?: number;
  title: string;
  content: string;
  type: 'discussion' | 'review' | 'question' | 'announcement';
  tags: string[];
  likes: number;
  replies: number;
  isLiked: boolean;
  isBookmarked: boolean;
  createdAt: string;
  user: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
    badge?: string;
  };
  book?: {
    title: string;
    author: string;
    coverImageUrl?: string;
  };
}

interface BookClub {
  id: number;
  name: string;
  description: string;
  bookId: number;
  members: number;
  isPublic: boolean;
  currentDiscussion: string;
  nextMeeting: string;
  organizer: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  book: {
    title: string;
    author: string;
    coverImageUrl?: string;
  };
}

interface LeaderboardEntry {
  userId: string;
  user: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  points: number;
  badge: string;
  contributions: number;
}

interface TrendingTopic {
  tag: string;
  count: number;
}

export function CommunityEngagement() {
  const [activeTab, setActiveTab] = useState('discussions');
  const [newPost, setNewPost] = useState({ title: '', content: '', type: 'discussion' as const, bookId: '' });
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch community posts
  const { data: posts = [] } = useQuery<CommunityPost[]>({
    queryKey: ['/api/community/posts', filter, searchQuery],
    queryFn: () => apiRequest('GET', `/api/community/posts?filter=${filter}&search=${searchQuery}`),
    enabled: true,
  });

  // Fetch book clubs
  const { data: bookClubs = [] } = useQuery<BookClub[]>({
    queryKey: ['/api/community/book-clubs'],
    queryFn: () => apiRequest('GET', '/api/community/book-clubs'),
    enabled: activeTab === 'clubs',
  });

  // Fetch leaderboard
  const { data: leaderboard = [] } = useQuery<LeaderboardEntry[]>({
    queryKey: ['/api/community/leaderboard'],
    queryFn: () => apiRequest('GET', '/api/community/leaderboard'),
    enabled: activeTab === 'leaderboard',
  });

  // Fetch trending topics
  const { data: trendingTopics = [] } = useQuery<TrendingTopic[]>({
    queryKey: ['/api/community/trending'],
    queryFn: () => apiRequest('GET', '/api/community/trending'),
    enabled: true,
  });

  // Create post mutation
  const createPostMutation = useMutation({
    mutationFn: async (postData: typeof newPost) => {
      return apiRequest('POST', '/api/community/posts', postData);
    },
    onSuccess: () => {
      setNewPost({ title: '', content: '', type: 'discussion', bookId: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts'] });
      toast({
        title: "Post Created",
        description: "Your post has been shared with the community",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Like post mutation
  const likePostMutation = useMutation({
    mutationFn: async ({ postId, action }: { postId: number; action: 'like' | 'unlike' }) => {
      return apiRequest('POST', `/api/community/posts/${postId}/like`, { action });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts'] });
    }
  });

  // Join book club mutation
  const joinClubMutation = useMutation({
    mutationFn: async (clubId: number) => {
      return apiRequest('POST', `/api/community/book-clubs/${clubId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/community/book-clubs'] });
      toast({
        title: "Joined Book Club",
        description: "Welcome to the book club! Check out the current discussion.",
      });
    }
  });

  const handleCreatePost = () => {
    if (!newPost.title.trim() || !newPost.content.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide both a title and content for your post",
        variant: "destructive",
      });
      return;
    }
    createPostMutation.mutate(newPost);
  };

  const handleLikePost = (postId: number, isLiked: boolean) => {
    likePostMutation.mutate({
      postId,
      action: isLiked ? 'unlike' : 'like'
    });
  };

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case 'discussion': return <MessageSquare className="h-4 w-4" />;
      case 'review': return <Star className="h-4 w-4" />;
      case 'question': return <Target className="h-4 w-4" />;
      case 'announcement': return <Trophy className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'discussion': return 'bg-blue-100 text-blue-700';
      case 'review': return 'bg-yellow-100 text-yellow-700';
      case 'question': return 'bg-green-100 text-green-700';
      case 'announcement': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Community Hub</h1>
        <p className="text-muted-foreground">
          Connect with fellow readers and authors, share insights, and discover new books
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1">
          <TabsTrigger value="discussions" className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base px-2 sm:px-3 py-2">
            <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Discussions</span>
            <span className="sm:hidden">Chat</span>
          </TabsTrigger>
          <TabsTrigger value="clubs" className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base px-2 sm:px-3 py-2">
            <Users className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Book Clubs</span>
            <span className="sm:hidden">Clubs</span>
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base px-2 sm:px-3 py-2">
            <Trophy className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Leaderboard</span>
            <span className="sm:hidden">Board</span>
          </TabsTrigger>
          <TabsTrigger value="events" className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base px-2 sm:px-3 py-2">
            <Calendar className="h-3 w-3 sm:h-4 sm:w-4" />
            Events
          </TabsTrigger>
        </TabsList>

        <TabsContent value="discussions" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              {/* Create New Post */}
              <Card>
                <CardHeader>
                  <CardTitle>Start a Discussion</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      placeholder="Post title..."
                      value={newPost.title}
                      onChange={(e) => setNewPost(prev => ({ ...prev, title: e.target.value }))}
                    />
                    <Select value={newPost.type} onValueChange={(value: any) => setNewPost(prev => ({ ...prev, type: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="discussion">Discussion</SelectItem>
                        <SelectItem value="review">Book Review</SelectItem>
                        <SelectItem value="question">Question</SelectItem>
                        <SelectItem value="announcement">Announcement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={newPost.content}
                    onChange={(e) => setNewPost(prev => ({ ...prev, content: e.target.value }))}
                    rows={3}
                  />
                  <Button onClick={handleCreatePost} disabled={createPostMutation.isPending}>
                    <Send className="h-4 w-4 mr-2" />
                    {createPostMutation.isPending ? 'Posting...' : 'Post'}
                  </Button>
                </CardContent>
              </Card>

              {/* Filters */}
              <div className="flex gap-4 items-center">
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Posts</SelectItem>
                    <SelectItem value="discussion">Discussions</SelectItem>
                    <SelectItem value="review">Reviews</SelectItem>
                    <SelectItem value="question">Questions</SelectItem>
                    <SelectItem value="announcement">Announcements</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Search discussions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
              </div>

              {/* Posts List */}
              <div className="space-y-4">
                {posts?.map((post: CommunityPost) => (
                  <Card key={post.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={post.user.profileImageUrl} />
                              <AvatarFallback>
                                {post.user.firstName.charAt(0)}{post.user.lastName.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">
                                  {post.user.firstName} {post.user.lastName}
                                </span>
                                {post.user.badge && (
                                  <Badge variant="secondary" className="text-xs">
                                    {post.user.badge}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>{formatDistanceToNow(new Date(post.createdAt))} ago</span>
                                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getPostTypeColor(post.type)}`}>
                                  {getPostTypeIcon(post.type)}
                                  {post.type}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold text-lg mb-2">{post.title}</h3>
                          <p className="text-muted-foreground">{post.content}</p>
                        </div>

                        {post.book && (
                          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                            <div className="w-12 h-16 bg-gray-200 rounded flex items-center justify-center">
                              <BookOpen className="h-6 w-6 text-gray-500" />
                            </div>
                            <div>
                              <p className="font-medium">{post.book.title}</p>
                              <p className="text-sm text-muted-foreground">by {post.book.author}</p>
                            </div>
                          </div>
                        )}

                        {post.tags.length > 0 && (
                          <div className="flex gap-2">
                            {post.tags.map((tag: string, index: number) => (
                              <Badge key={index} variant="outline">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t">
                          <div className="flex items-center gap-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleLikePost(post.id, post.isLiked)}
                              className={`gap-2 ${post.isLiked ? 'text-red-500' : ''}`}
                            >
                              <Heart className={`h-4 w-4 ${post.isLiked ? 'fill-current' : ''}`} />
                              {post.likes}
                            </Button>
                            <Button variant="ghost" size="sm" className="gap-2">
                              <MessageSquare className="h-4 w-4" />
                              {post.replies}
                            </Button>
                            <Button variant="ghost" size="sm" className="gap-2">
                              <Share2 className="h-4 w-4" />
                              Share
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={post.isBookmarked ? 'text-yellow-500' : ''}
                          >
                            <Bookmark className={`h-4 w-4 ${post.isBookmarked ? 'fill-current' : ''}`} />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Trending Topics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Trending Topics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {trendingTopics?.map((topic: TrendingTopic, index: number) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">#{topic.tag}</span>
                        <Badge variant="outline">{topic.count}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Community Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Community Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Active Members</span>
                    <span className="font-medium">2,847</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Posts Today</span>
                    <span className="font-medium">156</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Book Clubs</span>
                    <span className="font-medium">23</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Reviews This Week</span>
                    <span className="font-medium">89</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="clubs" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookClubs?.map((club: BookClub) => (
              <Card key={club.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-16 bg-gray-200 rounded flex items-center justify-center">
                      <BookOpen className="h-6 w-6 text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{club.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Reading: {club.book.title}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{club.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4" />
                      <span>{club.members} members</span>
                      {club.isPublic && <Badge variant="outline">Public</Badge>}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      <span>Next meeting: {club.nextMeeting}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm font-medium mb-1">Current Discussion:</p>
                    <p className="text-sm text-muted-foreground">{club.currentDiscussion}</p>
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={() => joinClubMutation.mutate(club.id)}
                    disabled={joinClubMutation.isPending}
                  >
                    Join Book Club
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Community Leaders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leaderboard.map((entry: LeaderboardEntry, index: number) => (
                  <div key={entry.userId} className="flex items-center gap-4 p-4 rounded-lg bg-muted">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold">
                      {index + 1}
                    </div>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={entry.user.profileImageUrl} />
                      <AvatarFallback>
                        {entry.user.firstName.charAt(0)}{entry.user.lastName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {entry.user.firstName} {entry.user.lastName}
                        </span>
                        <Badge variant="secondary">{entry.badge}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {entry.contributions} contributions
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">{entry.points}</div>
                      <div className="text-sm text-muted-foreground">points</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Community Events</h3>
            <p className="text-muted-foreground mb-6">
              Stay tuned for upcoming author readings, book discussions, and community events
            </p>
            <Button>
              <Calendar className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}