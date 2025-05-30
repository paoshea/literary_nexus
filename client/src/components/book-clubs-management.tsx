import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Users, 
  BookOpen, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Calendar,
  MessageCircle,
  Star,
  Clock,
  Target,
  TrendingUp,
  Settings,
  Crown,
  UserPlus,
  Eye,
  Award
} from "lucide-react";

interface BookClub {
  id: number;
  name: string;
  description: string;
  privacy: 'public' | 'private' | 'invite_only';
  member_count: number;
  max_members: number;
  created_at: string;
  creator_id: string;
  current_book: {
    id: number;
    title: string;
    author: string;
    cover_url?: string;
  } | null;
  reading_schedule: {
    start_date: string;
    end_date: string;
    chapters_per_week: number;
  } | null;
  status: 'active' | 'paused' | 'completed';
  category: string;
  is_member: boolean;
  is_moderator: boolean;
  member_role?: 'member' | 'moderator' | 'admin';
}

interface ClubMember {
  id: string;
  username: string;
  profile_image_url?: string;
  role: 'member' | 'moderator' | 'admin';
  joined_at: string;
  reading_progress: number;
  contributions: number;
  last_active: string;
}

interface Discussion {
  id: number;
  club_id: number;
  title: string;
  content: string;
  author: {
    id: string;
    username: string;
    profile_image_url?: string;
  };
  created_at: string;
  replies_count: number;
  likes_count: number;
  is_pinned: boolean;
  chapter_reference?: number;
}

interface ReadingEvent {
  id: number;
  club_id: number;
  title: string;
  description: string;
  event_type: 'discussion' | 'reading_session' | 'author_qa' | 'book_review';
  scheduled_at: string;
  duration_minutes: number;
  attendees_count: number;
  max_attendees?: number;
  is_attending: boolean;
  meeting_link?: string;
}

export function BookClubsManagement() {
  const [activeTab, setActiveTab] = useState("discover");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [selectedClub, setSelectedClub] = useState<BookClub | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch book clubs
  const { data: clubs = [], isLoading: clubsLoading } = useQuery<BookClub[]>({
    queryKey: ["/api/book-clubs", searchTerm, filterCategory],
    retry: false,
  });

  // Fetch user's clubs
  const { data: myClubs = [], isLoading: myClubsLoading } = useQuery<BookClub[]>({
    queryKey: ["/api/book-clubs/my-clubs"],
    retry: false,
  });

  // Fetch club members (when a club is selected)
  const { data: clubMembers = [], isLoading: membersLoading } = useQuery<ClubMember[]>({
    queryKey: ["/api/book-clubs", selectedClub?.id, "members"],
    enabled: !!selectedClub,
    retry: false,
  });

  // Fetch discussions
  const { data: discussions = [], isLoading: discussionsLoading } = useQuery<Discussion[]>({
    queryKey: ["/api/book-clubs", selectedClub?.id, "discussions"],
    enabled: !!selectedClub,
    retry: false,
  });

  // Fetch reading events
  const { data: readingEvents = [], isLoading: eventsLoading } = useQuery<ReadingEvent[]>({
    queryKey: ["/api/book-clubs", selectedClub?.id, "events"],
    enabled: !!selectedClub,
    retry: false,
  });

  // Create club mutation
  const createClubMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/book-clubs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/book-clubs"] });
      toast({ title: "Book club created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create book club", variant: "destructive" });
    },
  });

  // Join club mutation
  const joinClubMutation = useMutation({
    mutationFn: (clubId: number) => apiRequest("POST", `/api/book-clubs/${clubId}/join`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/book-clubs"] });
      toast({ title: "Successfully joined book club" });
    },
    onError: () => {
      toast({ title: "Failed to join book club", variant: "destructive" });
    },
  });

  // Leave club mutation
  const leaveClubMutation = useMutation({
    mutationFn: (clubId: number) => apiRequest("POST", `/api/book-clubs/${clubId}/leave`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/book-clubs"] });
      toast({ title: "Left book club successfully" });
    },
    onError: () => {
      toast({ title: "Failed to leave book club", variant: "destructive" });
    },
  });

  // Filter clubs based on search and category
  const filteredClubs = clubs.filter((club) => {
    const matchesSearch = club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         club.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || club.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories for filter
  const categories = clubs.reduce((acc: string[], club) => {
    if (!acc.includes(club.category)) {
      acc.push(club.category);
    }
    return acc;
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Book Clubs Management</h1>
        <p className="text-muted-foreground">
          Join reading communities, participate in discussions, and share your literary journey with fellow book lovers.
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="discover" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Discover
          </TabsTrigger>
          <TabsTrigger value="my-clubs" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            My Clubs
          </TabsTrigger>
          <TabsTrigger value="club-details" className="flex items-center gap-2" disabled={!selectedClub}>
            <BookOpen className="h-4 w-4" />
            Club Details
          </TabsTrigger>
          <TabsTrigger value="events" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Events
          </TabsTrigger>
        </TabsList>

        {/* Discover Tab */}
        <TabsContent value="discover" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="flex-1 flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search book clubs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <CreateClubDialog onSubmit={createClubMutation.mutate} />
          </div>

          {clubsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
                    <div className="h-20 bg-muted rounded mb-4"></div>
                    <div className="h-8 bg-muted rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClubs.map((club) => (
                <Card key={club.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">{club.name}</h3>
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">
                              {club.category}
                            </Badge>
                            <Badge 
                              variant={club.privacy === 'public' ? 'secondary' : 'default'} 
                              className="text-xs"
                            >
                              {club.privacy}
                            </Badge>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {club.status}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {club.description}
                      </p>

                      {club.current_book && (
                        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          <BookOpen className="h-4 w-4 text-primary" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {club.current_book.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              by {club.current_book.author}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span>{club.member_count}/{club.max_members}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(club.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {club.is_member ? (
                          <>
                            <Button 
                              size="sm" 
                              className="flex-1"
                              onClick={() => {
                                setSelectedClub(club);
                                setActiveTab("club-details");
                              }}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              View Club
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => leaveClubMutation.mutate(club.id)}
                            >
                              Leave
                            </Button>
                          </>
                        ) : (
                          <Button 
                            size="sm" 
                            className="flex-1"
                            onClick={() => joinClubMutation.mutate(club.id)}
                            disabled={club.member_count >= club.max_members}
                          >
                            <UserPlus className="h-3 w-3 mr-1" />
                            {club.member_count >= club.max_members ? 'Full' : 'Join Club'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* My Clubs Tab */}
        <TabsContent value="my-clubs" className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">My Book Clubs</h2>
              <p className="text-sm text-muted-foreground">
                Clubs you've joined and are actively participating in
              </p>
            </div>
            <CreateClubDialog onSubmit={createClubMutation.mutate} />
          </div>

          {myClubsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded w-1/3 mb-4"></div>
                    <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : myClubs.length > 0 ? (
            <div className="space-y-4">
              {myClubs.map((club) => (
                <Card key={club.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{club.name}</h3>
                          <Badge variant="outline">{club.member_role}</Badge>
                          {club.member_role === 'admin' && (
                            <Crown className="h-4 w-4 text-yellow-500" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">
                          {club.description}
                        </p>
                        
                        {club.current_book && club.reading_schedule && (
                          <div className="bg-muted p-4 rounded-lg mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">Current Reading</h4>
                              <Badge variant="secondary">
                                {club.reading_schedule.chapters_per_week} chapters/week
                              </Badge>
                            </div>
                            <p className="text-sm mb-2">{club.current_book.title}</p>
                            <Progress value={65} className="h-2" />
                            <p className="text-xs text-muted-foreground mt-1">
                              Due: {new Date(club.reading_schedule.end_date).toLocaleDateString()}
                            </p>
                          </div>
                        )}

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            <span>{club.member_count} members</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageCircle className="h-3 w-3" />
                            <span>Active discussions</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            <span>{club.status}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm"
                          onClick={() => {
                            setSelectedClub(club);
                            setActiveTab("club-details");
                          }}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        {club.member_role === 'admin' && (
                          <Button variant="outline" size="sm">
                            <Settings className="h-3 w-3 mr-1" />
                            Manage
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-medium mb-2">No Book Clubs Yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Join your first book club to start connecting with other readers
                </p>
                <Button onClick={() => setActiveTab("discover")}>
                  Discover Clubs
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Club Details Tab */}
        <TabsContent value="club-details" className="space-y-6">
          {selectedClub && (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {selectedClub.name}
                        <Badge variant="outline">{selectedClub.privacy}</Badge>
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {selectedClub.description}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {selectedClub.is_moderator && (
                        <Button variant="outline" size="sm">
                          <Settings className="h-3 w-3 mr-1" />
                          Manage
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-medium">Club Stats</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Members</span>
                          <span className="text-sm font-medium">
                            {selectedClub.member_count}/{selectedClub.max_members}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Category</span>
                          <span className="text-sm font-medium">{selectedClub.category}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Status</span>
                          <Badge variant="outline" className="text-xs">
                            {selectedClub.status}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {selectedClub.current_book && (
                      <div className="space-y-4">
                        <h4 className="font-medium">Current Book</h4>
                        <div className="p-4 bg-muted rounded-lg">
                          <h5 className="font-medium mb-1">{selectedClub.current_book.title}</h5>
                          <p className="text-sm text-muted-foreground mb-3">
                            by {selectedClub.current_book.author}
                          </p>
                          {selectedClub.reading_schedule && (
                            <div className="space-y-2">
                              <Progress value={45} className="h-2" />
                              <div className="flex justify-between text-xs text-muted-foreground">
                                <span>Started: {new Date(selectedClub.reading_schedule.start_date).toLocaleDateString()}</span>
                                <span>Due: {new Date(selectedClub.reading_schedule.end_date).toLocaleDateString()}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      <h4 className="font-medium">Recent Activity</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <MessageCircle className="h-3 w-3 text-blue-500" />
                          <span>5 new discussions</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <UserPlus className="h-3 w-3 text-green-500" />
                          <span>2 new members</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-3 w-3 text-purple-500" />
                          <span>1 upcoming event</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Members and Discussions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Members ({clubMembers.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {membersLoading ? (
                      <div className="space-y-3">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="flex items-center gap-3 animate-pulse">
                            <div className="w-8 h-8 bg-muted rounded-full"></div>
                            <div className="flex-1">
                              <div className="h-3 bg-muted rounded w-1/2 mb-1"></div>
                              <div className="h-2 bg-muted rounded w-1/4"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {clubMembers.map((member) => (
                          <div key={member.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={member.profile_image_url} />
                                <AvatarFallback>
                                  {member.username.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{member.username}</p>
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className="text-xs">
                                    {member.role}
                                  </Badge>
                                  {member.role === 'admin' && (
                                    <Crown className="h-3 w-3 text-yellow-500" />
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">
                                {member.reading_progress}% progress
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {member.contributions} contributions
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="h-5 w-5" />
                      Recent Discussions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {discussionsLoading ? (
                      <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="animate-pulse">
                            <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                            <div className="h-3 bg-muted rounded w-1/2"></div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-64 overflow-y-auto">
                        {discussions.map((discussion) => (
                          <div key={discussion.id} className="space-y-2">
                            <div className="flex items-start justify-between">
                              <h4 className="text-sm font-medium line-clamp-1">
                                {discussion.title}
                              </h4>
                              {discussion.is_pinned && (
                                <Star className="h-3 w-3 text-yellow-500 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {discussion.content}
                            </p>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>by {discussion.author.username}</span>
                              <div className="flex items-center gap-2">
                                <span>{discussion.replies_count} replies</span>
                                <span>{discussion.likes_count} likes</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* Events Tab */}
        <TabsContent value="events" className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">Reading Events</h2>
              <p className="text-sm text-muted-foreground">
                Join virtual discussions, reading sessions, and author Q&As
              </p>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          </div>

          {eventsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
                    <div className="h-8 bg-muted rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {readingEvents.map((event) => (
                <Card key={event.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium">{event.title}</h3>
                          <Badge variant="outline" className="text-xs mt-1">
                            {event.event_type.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="text-right text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{event.duration_minutes}m</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {event.description}
                      </p>

                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(event.scheduled_at).toLocaleDateString()}</span>
                          <span>{new Date(event.scheduled_at).toLocaleTimeString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span>{event.attendees_count}</span>
                          {event.max_attendees && (
                            <span>/{event.max_attendees}</span>
                          )}
                        </div>
                      </div>

                      <Button 
                        size="sm" 
                        className="w-full"
                        variant={event.is_attending ? "outline" : "default"}
                      >
                        {event.is_attending ? "Attending" : "Join Event"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Create Club Dialog Component
function CreateClubDialog({ onSubmit }: { onSubmit: (data: any) => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    privacy: "public",
    category: "fiction",
    max_members: 50
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setOpen(false);
    setFormData({
      name: "",
      description: "",
      privacy: "public",
      category: "fiction",
      max_members: 50
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Club
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Book Club</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="club-name">Club Name</Label>
            <Input
              id="club-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="club-description">Description</Label>
            <Textarea
              id="club-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="privacy">Privacy</Label>
              <Select value={formData.privacy} onValueChange={(value) => setFormData({ ...formData, privacy: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="invite_only">Invite Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fiction">Fiction</SelectItem>
                  <SelectItem value="non-fiction">Non-Fiction</SelectItem>
                  <SelectItem value="mystery">Mystery</SelectItem>
                  <SelectItem value="romance">Romance</SelectItem>
                  <SelectItem value="sci-fi">Sci-Fi</SelectItem>
                  <SelectItem value="biography">Biography</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="max-members">Maximum Members</Label>
            <Input
              id="max-members"
              type="number"
              min="5"
              max="500"
              value={formData.max_members}
              onChange={(e) => setFormData({ ...formData, max_members: parseInt(e.target.value) })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Club</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}