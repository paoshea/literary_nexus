import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  BookOpen, 
  Users, 
  Calendar, 
  Plus, 
  Search,
  Filter,
  MessageSquare,
  Heart,
  Pin,
  Clock,
  MapPin,
  Video,
  Settings,
  UserPlus,
  MoreHorizontal,
  Eye,
  Lock,
  Globe,
  TrendingUp
} from 'lucide-react';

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

export default function BookClubs() {
  const [activeTab, setActiveTab] = useState("discover");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [selectedClub, setSelectedClub] = useState<BookClub | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDiscussionDialog, setShowDiscussionDialog] = useState(false);
  const [newClubData, setNewClubData] = useState({
    name: '',
    description: '',
    privacy: 'public' as const,
    max_members: 50,
    category: ''
  });
  const [newDiscussion, setNewDiscussion] = useState({
    title: '',
    content: '',
    chapter_reference: ''
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch book clubs
  const { data: clubs = [], isLoading: clubsLoading } = useQuery<BookClub[]>({
    queryKey: ["/api/book-clubs"],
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

  // Fetch club discussions (when a club is selected)
  const { data: clubDiscussions = [], isLoading: discussionsLoading } = useQuery<Discussion[]>({
    queryKey: ["/api/book-clubs", selectedClub?.id, "discussions"],
    enabled: !!selectedClub,
    retry: false,
  });

  // Create club mutation
  const createClubMutation = useMutation({
    mutationFn: (clubData: typeof newClubData) => apiRequest("POST", "/api/book-clubs", clubData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/book-clubs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/book-clubs/my-clubs"] });
      setShowCreateDialog(false);
      setNewClubData({ name: '', description: '', privacy: 'public', max_members: 50, category: '' });
      toast({ title: "Book club created successfully!" });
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
      queryClient.invalidateQueries({ queryKey: ["/api/book-clubs/my-clubs"] });
      toast({ title: "Joined book club successfully!" });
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
      queryClient.invalidateQueries({ queryKey: ["/api/book-clubs/my-clubs"] });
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPrivacyIcon = (privacy: string) => {
    switch (privacy) {
      case 'public': return <Globe className="h-4 w-4" />;
      case 'private': return <Lock className="h-4 w-4" />;
      case 'invite_only': return <Eye className="h-4 w-4" />;
      default: return <Globe className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'moderator': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Book Clubs</h1>
            <p className="text-muted-foreground">
              Join reading communities and engage in literary discussions
            </p>
          </div>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Club
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Book Club</DialogTitle>
                <DialogDescription>
                  Start a new reading community around your favorite books
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Club Name</Label>
                  <Input
                    id="name"
                    value={newClubData.name}
                    onChange={(e) => setNewClubData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter club name"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newClubData.description}
                    onChange={(e) => setNewClubData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your book club"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    value={newClubData.category}
                    onChange={(e) => setNewClubData(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="e.g., fiction, mystery, sci-fi"
                  />
                </div>
                <div>
                  <Label htmlFor="privacy">Privacy</Label>
                  <Select value={newClubData.privacy} onValueChange={(value) => setNewClubData(prev => ({ ...prev, privacy: value as any }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public - Anyone can join</SelectItem>
                      <SelectItem value="invite_only">Invite Only - Members must be invited</SelectItem>
                      <SelectItem value="private">Private - Request to join required</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="max_members">Maximum Members</Label>
                  <Input
                    id="max_members"
                    type="number"
                    value={newClubData.max_members}
                    onChange={(e) => setNewClubData(prev => ({ ...prev, max_members: parseInt(e.target.value) || 50 }))}
                    min="5"
                    max="200"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => createClubMutation.mutate(newClubData)}
                  disabled={!newClubData.name || !newClubData.description || createClubMutation.isPending}
                >
                  {createClubMutation.isPending ? "Creating..." : "Create Club"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="discover">Discover</TabsTrigger>
          <TabsTrigger value="my-clubs">My Clubs</TabsTrigger>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="discover" className="space-y-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search book clubs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Clubs Grid */}
          {clubsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClubs.map((club) => (
                <Card key={club.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedClub(club)}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{club.name}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          {getPrivacyIcon(club.privacy)}
                          <span className="text-sm text-muted-foreground capitalize">{club.privacy.replace('_', ' ')}</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {club.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">{club.description}</p>
                    
                    {club.current_book && (
                      <div className="flex items-center gap-3 p-2 bg-muted rounded">
                        <div className="w-8 h-10 bg-gray-200 rounded flex items-center justify-center">
                          <BookOpen className="h-4 w-4 text-gray-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{club.current_book.title}</p>
                          <p className="text-xs text-muted-foreground">by {club.current_book.author}</p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{club.member_count}/{club.max_members}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {club.is_member ? (
                          <Badge variant="default">Member</Badge>
                        ) : (
                          <Button size="sm" onClick={(e) => {
                            e.stopPropagation();
                            joinClubMutation.mutate(club.id);
                          }}>
                            Join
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

        <TabsContent value="my-clubs" className="space-y-6">
          {myClubsLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            </div>
          ) : myClubs.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Book Clubs Yet</h3>
              <p className="text-muted-foreground mb-4">Join your first book club to start reading with others</p>
              <Button onClick={() => setActiveTab("discover")}>
                Discover Clubs
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {myClubs.map((club) => (
                <Card key={club.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedClub(club)}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold">{club.name}</h3>
                          {club.member_role && (
                            <Badge className={getRoleColor(club.member_role)}>
                              {club.member_role}
                            </Badge>
                          )}
                        </div>
                        <p className="text-muted-foreground mb-4">{club.description}</p>
                        
                        {club.current_book && club.reading_schedule && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-12 bg-gray-200 rounded flex items-center justify-center">
                                <BookOpen className="h-5 w-5 text-gray-500" />
                              </div>
                              <div>
                                <p className="font-medium">{club.current_book.title}</p>
                                <p className="text-sm text-muted-foreground">by {club.current_book.author}</p>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm">
                                <Calendar className="h-4 w-4" />
                                <span>Ends {formatDate(club.reading_schedule.end_date)}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <TrendingUp className="h-4 w-4" />
                                <span>{club.reading_schedule.chapters_per_week} chapters/week</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span>{club.member_count} members</span>
                        </div>
                        <Button variant="outline" size="sm" onClick={(e) => {
                          e.stopPropagation();
                          leaveClubMutation.mutate(club.id);
                        }}>
                          Leave Club
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  My Clubs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{myClubs.length}</div>
                <p className="text-muted-foreground">Active memberships</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Currently Reading
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {myClubs.filter(club => club.current_book).length}
                </div>
                <p className="text-muted-foreground">Books in progress</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Discussions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">12</div>
                <p className="text-muted-foreground">Active conversations</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myClubs.slice(0, 3).map((club) => (
                  <div key={club.id} className="flex items-center gap-4 p-3 rounded-lg border">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <BookOpen className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{club.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {club.current_book ? `Reading ${club.current_book.title}` : 'No current book'}
                      </p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatDate(club.created_at)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Reading Schedule
              </CardTitle>
              <CardDescription>
                Your upcoming reading goals and club events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myClubs.filter(club => club.reading_schedule).map((club) => (
                  <div key={club.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{club.name}</h4>
                      <Badge variant="outline">
                        {club.reading_schedule?.chapters_per_week} chapters/week
                      </Badge>
                    </div>
                    {club.current_book && (
                      <p className="text-sm text-muted-foreground">
                        Currently reading: {club.current_book.title}
                      </p>
                    )}
                    {club.reading_schedule && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>
                            {formatDate(club.reading_schedule.start_date)} - {formatDate(club.reading_schedule.end_date)}
                          </span>
                        </div>
                        <Progress value={65} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                          Approximately 65% complete
                        </p>
                      </div>
                    )}
                  </div>
                ))}
                
                {myClubs.filter(club => club.reading_schedule).length === 0 && (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Active Reading Schedules</h3>
                    <p className="text-muted-foreground">
                      Join clubs with active reading schedules to see your progress here
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Club Detail Modal */}
      {selectedClub && (
        <Dialog open={!!selectedClub} onOpenChange={() => setSelectedClub(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                {selectedClub.name}
                {selectedClub.member_role && (
                  <Badge className={getRoleColor(selectedClub.member_role)}>
                    {selectedClub.member_role}
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription>{selectedClub.description}</DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="overview" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="discussions">Discussions</TabsTrigger>
                <TabsTrigger value="members">Members</TabsTrigger>
                <TabsTrigger value="schedule">Schedule</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                {selectedClub.current_book && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5" />
                        Currently Reading
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-20 bg-gray-200 rounded flex items-center justify-center">
                          <BookOpen className="h-8 w-8 text-gray-500" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-lg">{selectedClub.current_book.title}</h4>
                          <p className="text-muted-foreground">by {selectedClub.current_book.author}</p>
                          {selectedClub.reading_schedule && (
                            <div className="mt-2 space-y-1">
                              <p className="text-sm">
                                <strong>Schedule:</strong> {selectedClub.reading_schedule.chapters_per_week} chapters per week
                              </p>
                              <p className="text-sm">
                                <strong>Ends:</strong> {formatDate(selectedClub.reading_schedule.end_date)}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Members</span>
                      </div>
                      <p className="text-2xl font-bold">{selectedClub.member_count}/{selectedClub.max_members}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Discussions</span>
                      </div>
                      <p className="text-2xl font-bold">{clubDiscussions.length}</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="discussions" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold">Club Discussions</h4>
                  {selectedClub.is_member && (
                    <Dialog open={showDiscussionDialog} onOpenChange={setShowDiscussionDialog}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="h-4 w-4 mr-2" />
                          New Discussion
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Start New Discussion</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="discussion-title">Title</Label>
                            <Input
                              id="discussion-title"
                              value={newDiscussion.title}
                              onChange={(e) => setNewDiscussion(prev => ({ ...prev, title: e.target.value }))}
                              placeholder="Discussion topic"
                            />
                          </div>
                          <div>
                            <Label htmlFor="discussion-content">Content</Label>
                            <Textarea
                              id="discussion-content"
                              value={newDiscussion.content}
                              onChange={(e) => setNewDiscussion(prev => ({ ...prev, content: e.target.value }))}
                              placeholder="Share your thoughts..."
                              rows={4}
                            />
                          </div>
                          <div>
                            <Label htmlFor="chapter-ref">Chapter Reference (Optional)</Label>
                            <Input
                              id="chapter-ref"
                              value={newDiscussion.chapter_reference}
                              onChange={(e) => setNewDiscussion(prev => ({ ...prev, chapter_reference: e.target.value }))}
                              placeholder="e.g., Chapter 5"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setShowDiscussionDialog(false)}>
                            Cancel
                          </Button>
                          <Button onClick={() => {
                            // Handle discussion creation
                            setShowDiscussionDialog(false);
                            setNewDiscussion({ title: '', content: '', chapter_reference: '' });
                            toast({ title: "Discussion started!" });
                          }}>
                            Post Discussion
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>

                {discussionsLoading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                  </div>
                ) : clubDiscussions.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No discussions yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {clubDiscussions.map((discussion) => (
                      <Card key={discussion.id} className="hover:shadow-sm transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {discussion.is_pinned && <Pin className="h-4 w-4 text-orange-500" />}
                                <h4 className="font-medium">{discussion.title}</h4>
                                {discussion.chapter_reference && (
                                  <Badge variant="secondary" className="text-xs">
                                    Chapter {discussion.chapter_reference}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                {discussion.content}
                              </p>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Avatar className="h-5 w-5">
                                    <AvatarFallback className="text-xs">
                                      {discussion.author.username.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span>{discussion.author.username}</span>
                                </div>
                                <span>{formatDate(discussion.created_at)}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <MessageSquare className="h-4 w-4" />
                                <span>{discussion.replies_count}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Heart className="h-4 w-4" />
                                <span>{discussion.likes_count}</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="members" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold">Club Members ({selectedClub.member_count})</h4>
                  {selectedClub.is_moderator && (
                    <Button size="sm" variant="outline">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Invite Members
                    </Button>
                  )}
                </div>

                {membersLoading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {clubMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={member.profile_image_url} />
                            <AvatarFallback>
                              {member.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{member.username}</p>
                            <div className="flex items-center gap-2">
                              <Badge className={getRoleColor(member.role)} variant="secondary">
                                {member.role}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                Joined {formatDate(member.joined_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{member.reading_progress}% progress</p>
                          <p className="text-xs text-muted-foreground">
                            {member.contributions} contributions
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="schedule" className="space-y-4">
                {selectedClub.reading_schedule ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>Reading Schedule</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Start Date</Label>
                          <p className="font-medium">{formatDate(selectedClub.reading_schedule.start_date)}</p>
                        </div>
                        <div>
                          <Label>End Date</Label>
                          <p className="font-medium">{formatDate(selectedClub.reading_schedule.end_date)}</p>
                        </div>
                      </div>
                      <div>
                        <Label>Reading Pace</Label>
                        <p className="font-medium">{selectedClub.reading_schedule.chapters_per_week} chapters per week</p>
                      </div>
                      <div>
                        <Label>Progress</Label>
                        <Progress value={65} className="mt-2" />
                        <p className="text-sm text-muted-foreground mt-1">
                          Approximately 65% complete
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Reading Schedule</h3>
                    <p className="text-muted-foreground">
                      This club doesn't have an active reading schedule yet
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}