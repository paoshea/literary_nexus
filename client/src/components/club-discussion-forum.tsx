import { useState, useEffect } from "react";
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket, useWebSocketChannel } from "@/hooks/useWebSocket";
import { 
  MessageCircle, 
  Plus, 
  Pin, 
  Heart,
  Reply,
  BookOpen,
  Calendar,
  Users,
  TrendingUp,
  Filter,
  Search,
  Star,
  Clock,
  Wifi,
  WifiOff
} from "lucide-react";

interface Discussion {
  id: number;
  title: string;
  content: string;
  discussionType: string;
  chapterReference?: string;
  isPinned: boolean;
  isLocked: boolean;
  likeCount: number;
  replyCount: number;
  createdAt: string;
  userId: string;
  authorName: string;
  lastReplyAt?: string;
}

interface ClubDiscussionForumProps {
  clubId: number;
  userRole?: string;
  isUserMember: boolean;
}

export function ClubDiscussionForum({ clubId, userRole, isUserMember }: ClubDiscussionForumProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedChapter, setSelectedChapter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newDiscussion, setNewDiscussion] = useState({
    title: "",
    content: "",
    discussionType: "general",
    chapterReference: ""
  });
  const [liveDiscussions, setLiveDiscussions] = useState<Discussion[]>([]);
  const [activeMembers, setActiveMembers] = useState<string[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isConnected } = useWebSocket();

  // Subscribe to real-time discussion updates for this book club
  useWebSocketChannel(
    `book_club_${clubId}_discussions`,
    'book_club_activity',
    (data: any) => {
      if (data.type === 'new_discussion') {
        // Add new discussion to the top of the list
        setLiveDiscussions(prev => [data.discussion, ...prev]);
        toast({
          title: "New Discussion",
          description: `${data.discussion.authorName} started: "${data.discussion.title}"`
        });
        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'discussions'] });
      } else if (data.type === 'discussion_like') {
        // Update like count in real-time
        setLiveDiscussions(prev => 
          prev.map(discussion => 
            discussion.id === data.discussionId 
              ? { ...discussion, likeCount: data.newLikeCount }
              : discussion
          )
        );
      } else if (data.type === 'new_reply') {
        // Update reply count in real-time
        setLiveDiscussions(prev => 
          prev.map(discussion => 
            discussion.id === data.discussionId 
              ? { ...discussion, replyCount: data.newReplyCount, lastReplyAt: data.timestamp }
              : discussion
          )
        );
        toast({
          title: "New Reply",
          description: `${data.authorName} replied to "${data.discussionTitle}"`
        });
      }
    },
    isUserMember && isConnected
  );

  // Subscribe to active members in this club
  useWebSocketChannel(
    `book_club_${clubId}_presence`,
    'member_presence',
    (data: any) => {
      setActiveMembers(data.activeMembers || []);
    },
    isUserMember && isConnected
  );

  // Send presence when component mounts and user is a member
  useEffect(() => {
    if (isUserMember && isConnected) {
      // Join club presence channel
      // This would be handled by the WebSocket service
      console.log(`📍 Joining presence for club ${clubId}`);
    }
  }, [isUserMember, isConnected, clubId]);

  // Fetch discussions
  const { data: discussions = [], isLoading } = useQuery({
    queryKey: ['/api/book-clubs', clubId, 'discussions', { type: selectedType, chapter: selectedChapter }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedType !== 'all') params.set('type', selectedType);
      if (selectedChapter !== 'all') params.set('chapter', selectedChapter);
      
      const response = await fetch(`/api/book-clubs/${clubId}/discussions?${params}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch discussions');
      return response.json();
    },
    enabled: isUserMember
  });

  // Create discussion mutation
  const createDiscussionMutation = useMutation({
    mutationFn: async (discussionData: typeof newDiscussion) => {
      const response = await fetch(`/api/book-clubs/${clubId}/discussions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(discussionData),
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to create discussion');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Discussion Created", description: "Your discussion has been posted successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'discussions'] });
      setIsCreateDialogOpen(false);
      setNewDiscussion({ title: "", content: "", discussionType: "general", chapterReference: "" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create discussion", variant: "destructive" });
    }
  });

  const handleCreateDiscussion = () => {
    if (!newDiscussion.title.trim() || !newDiscussion.content.trim()) {
      toast({ title: "Missing Information", description: "Please fill in title and content", variant: "destructive" });
      return;
    }
    createDiscussionMutation.mutate(newDiscussion);
  };

  // Combine server discussions with live discussions, avoiding duplicates
  const allDiscussions = React.useMemo(() => {
    const combined = [...discussions];
    
    // Add live discussions that aren't already in the server data
    liveDiscussions.forEach(liveDiscussion => {
      const exists = discussions.find((d: Discussion) => d.id === liveDiscussion.id);
      if (!exists) {
        combined.unshift(liveDiscussion);
      }
    });
    
    return combined;
  }, [discussions, liveDiscussions]);

  const filteredDiscussions = allDiscussions.filter((discussion: Discussion) => {
    const matchesSearch = searchQuery === "" || 
      discussion.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      discussion.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const discussionTypes = [
    { value: "all", label: "All Discussions" },
    { value: "general", label: "General Discussion" },
    { value: "chapter", label: "Chapter Discussion" },
    { value: "spoiler", label: "Spoiler Discussion" },
    { value: "announcement", label: "Announcements" }
  ];

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  if (!isUserMember) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <MessageCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Join to Access Discussions</h3>
          <p className="text-muted-foreground">
            Join this book club to participate in discussions and connect with other readers.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Discussion Header & Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Discussion Forum
                {/* Real-time connection indicator */}
                {isConnected ? (
                  <span title="Live updates enabled">
                    <Wifi className="h-4 w-4 text-green-500" />
                  </span>
                ) : (
                  <span title="Offline - no live updates">
                    <WifiOff className="h-4 w-4 text-gray-400" />
                  </span>
                )}
              </CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                <span>Connect with fellow readers and share your thoughts</span>
                {activeMembers.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    <Users className="h-3 w-3 mr-1" />
                    {activeMembers.length} active
                  </Badge>
                )}
              </div>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Discussion
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Start a New Discussion</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="title">Discussion Title</Label>
                    <Input
                      id="title"
                      placeholder="What would you like to discuss?"
                      value={newDiscussion.title}
                      onChange={(e) => setNewDiscussion({ ...newDiscussion, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Discussion Type</Label>
                    <Select value={newDiscussion.discussionType} onValueChange={(value) => setNewDiscussion({ ...newDiscussion, discussionType: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Discussion</SelectItem>
                        <SelectItem value="chapter">Chapter Discussion</SelectItem>
                        <SelectItem value="spoiler">Spoiler Discussion</SelectItem>
                        {(userRole === 'admin' || userRole === 'moderator') && (
                          <SelectItem value="announcement">Announcement</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  {newDiscussion.discussionType === 'chapter' && (
                    <div>
                      <Label htmlFor="chapter">Chapter Reference</Label>
                      <Input
                        id="chapter"
                        placeholder="e.g., Chapter 5, Pages 120-140"
                        value={newDiscussion.chapterReference}
                        onChange={(e) => setNewDiscussion({ ...newDiscussion, chapterReference: e.target.value })}
                      />
                    </div>
                  )}
                  <div>
                    <Label htmlFor="content">Content</Label>
                    <Textarea
                      id="content"
                      placeholder="Share your thoughts, questions, or insights..."
                      value={newDiscussion.content}
                      onChange={(e) => setNewDiscussion({ ...newDiscussion, content: e.target.value })}
                      className="min-h-[120px]"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateDiscussion} disabled={createDiscussionMutation.isPending}>
                      {createDiscussionMutation.isPending ? "Creating..." : "Create Discussion"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and Filter Controls */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search discussions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {discussionTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Discussions List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">Loading discussions...</p>
          </div>
        ) : filteredDiscussions.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Discussions Yet</h3>
              <p className="text-muted-foreground mb-4">
                Be the first to start a discussion in this book club!
              </p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Start Discussion
              </Button>
            </CardContent>
          </Card>
        ) : (
          filteredDiscussions.map((discussion: Discussion) => (
            <Card key={discussion.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {discussion.isPinned && (
                        <Pin className="h-4 w-4 text-amber-600" />
                      )}
                      <Badge variant={discussion.discussionType === 'announcement' ? 'default' : 'secondary'}>
                        {discussion.discussionType === 'general' ? 'General' :
                         discussion.discussionType === 'chapter' ? 'Chapter' :
                         discussion.discussionType === 'spoiler' ? 'Spoiler' :
                         discussion.discussionType === 'announcement' ? 'Announcement' : discussion.discussionType}
                      </Badge>
                      {discussion.chapterReference && (
                        <Badge variant="outline">
                          <BookOpen className="h-3 w-3 mr-1" />
                          {discussion.chapterReference}
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold mb-2 hover:text-primary cursor-pointer">
                      {discussion.title}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                      {discussion.content}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>By {discussion.authorName}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(discussion.createdAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Reply className="h-3 w-3" />
                        {discussion.replyCount} replies
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="h-3 w-3" />
                        {discussion.likeCount} likes
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}