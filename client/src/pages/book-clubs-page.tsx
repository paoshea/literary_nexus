import { useEffect, useState } from "react";
import { useSearch } from "wouter";
import { bookClubsTabFromSearch } from "@/lib/book-clubs-navigation";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  BookOpen, 
  Calendar, 
  MessageCircle,
  Plus,
  Search,
  Globe,
  Lock,
  UserCheck,
  ArrowRight,
  Settings,
  Activity,
  Clock,
  Home,
  ArrowLeft,
  ChevronRight
} from "lucide-react";

interface BookClub {
  id: number;
  name: string;
  description: string;
  privacy: string;
  category: string;
  maxMembers: number;
  memberCount: string;
  isUserMember: boolean;
  userRole?: string;
  status: string;
  createdAt: string;
  readingSchedule?: any;
  guidelines?: string;
}

export default function BookClubsPage() {
  const search = useSearch();
  const [activeTab, setActiveTab] = useState(() => bookClubsTabFromSearch(search));
  useEffect(() => setActiveTab(bookClubsTabFromSearch(search)), [search]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPrivacy, setSelectedPrivacy] = useState("all");
  const [sortBy, setSortBy] = useState("members");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newClub, setNewClub] = useState({
    name: "",
    description: "",
    category: "fiction",
    privacy: "public",
    maxMembers: "50",
    guidelines: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch book clubs with search/filter parameters
  const { data: clubs = [], isLoading } = useQuery({
    queryKey: ['/api/book-clubs', { search: searchQuery, category: selectedCategory, privacy: selectedPrivacy, sort: sortBy }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (selectedPrivacy !== 'all') params.set('privacy', selectedPrivacy);
      if (sortBy) params.set('sortBy', sortBy);
      
      const response = await fetch(`/api/book-clubs?${params}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch clubs');
      return response.json();
    }
  });

  // Create club mutation
  const createClubMutation = useMutation({
    mutationFn: async (clubData: typeof newClub) => {
      const response = await fetch('/api/book-clubs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...clubData,
          maxMembers: parseInt(clubData.maxMembers)
        }),
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to create club');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Club Created!", description: "Your book club has been created successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs'] });
      setIsCreateDialogOpen(false);
      setNewClub({ name: "", description: "", category: "fiction", privacy: "public", maxMembers: "50", guidelines: "" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create book club", variant: "destructive" });
    }
  });

  // Join club mutation
  const joinClubMutation = useMutation({
    mutationFn: async (clubId: number) => {
      const response = await fetch(`/api/book-clubs/${clubId}/join`, {
        method: 'POST',
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to join club');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Joined!", description: "You've successfully joined the book club." });
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to join club", variant: "destructive" });
    }
  });

  const handleCreateClub = () => {
    if (!newClub.name.trim() || !newClub.description.trim()) {
      toast({ title: "Missing Information", description: "Please fill in club name and description", variant: "destructive" });
      return;
    }
    createClubMutation.mutate(newClub);
  };

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "fiction", label: "Fiction" },
    { value: "non_fiction", label: "Non-Fiction" },
    { value: "mystery", label: "Mystery & Thriller" },
    { value: "science_fiction", label: "Science Fiction" },
    { value: "romance", label: "Romance" },
    { value: "fantasy", label: "Fantasy" },
    { value: "biography", label: "Biography" },
    { value: "history", label: "History" },
    { value: "classics", label: "Classics" }
  ];

  const privacyTypes = [
    { value: "all", label: "All Types" },
    { value: "public", label: "Public", icon: Globe },
    { value: "private", label: "Private", icon: Lock },
    { value: "invite_only", label: "Invite Only", icon: UserCheck }
  ];

  const sortOptions = [
    { value: "members", label: "Most Members" },
    { value: "activity", label: "Most Active" },
    { value: "created", label: "Newest" },
    { value: "alphabetical", label: "Alphabetical" }
  ];

  const getPrivacyIcon = (privacy: string) => {
    const privacyType = privacyTypes.find(p => p.value === privacy);
    return privacyType?.icon || Globe;
  };

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-6 space-y-6 sm:space-y-8">
      {/* Navigation Header */}
      <div className="flex items-center gap-2 sm:gap-4 pb-3 sm:pb-4 border-b">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="gap-1 sm:gap-2 min-h-[44px] px-2 sm:px-3">
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Button>
        </Link>
        <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
        <span className="text-sm sm:text-base text-muted-foreground">Book Clubs</span>
      </div>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:gap-6">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">Book Clubs</h1>
          <p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed">
            Join reading communities, participate in discussions, and share your literary journey with fellow book lovers.
          </p>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="grid w-full sm:w-auto grid-cols-2 sm:grid-cols-4 h-auto p-1">
            <TabsTrigger value="browse" className="text-xs sm:text-sm py-2 px-2 sm:px-3 min-h-[44px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <span className="hidden sm:inline">Browse Clubs</span>
              <span className="sm:hidden">Browse</span>
            </TabsTrigger>
            <TabsTrigger value="my-clubs" className="text-xs sm:text-sm py-2 px-2 sm:px-3 min-h-[44px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <span className="hidden sm:inline">My Clubs</span>
              <span className="sm:hidden">Mine</span>
            </TabsTrigger>
            <TabsTrigger value="discussions" className="text-xs sm:text-sm py-2 px-2 sm:px-3 min-h-[44px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <span className="hidden sm:inline">Discussions</span>
              <span className="sm:hidden">Discuss</span>
            </TabsTrigger>
            <TabsTrigger value="events" className="text-xs sm:text-sm py-2 px-2 sm:px-3 min-h-[44px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Events
            </TabsTrigger>
          </TabsList>

          {/* Context-Specific Action Buttons */}
          <div className="flex gap-2 justify-center sm:justify-end w-full sm:w-auto">
            {activeTab === "browse" && (
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    className="min-h-[44px] px-4 sm:px-6 text-sm sm:text-base font-medium"
                    style={{ 
                      backgroundColor: 'hsl(var(--primary))', 
                      color: 'hsl(var(--primary-foreground))',
                      border: 'none'
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Create Book Club</span>
                    <span className="sm:hidden">Create Club</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Book Club</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label htmlFor="club-name">Club Name</Label>
                      <Input
                        id="club-name"
                        placeholder="Enter a memorable club name"
                        value={newClub.name}
                        onChange={(e) => setNewClub({ ...newClub, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="club-description">Description</Label>
                      <Textarea
                        id="club-description"
                        placeholder="Describe your club's focus and goals"
                        value={newClub.description}
                        onChange={(e) => setNewClub({ ...newClub, description: e.target.value })}
                        className="min-h-[100px]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Category</Label>
                        <Select value={newClub.category} onValueChange={(value) => setNewClub({ ...newClub, category: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.slice(1).map(cat => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Privacy</Label>
                        <Select value={newClub.privacy} onValueChange={(value) => setNewClub({ ...newClub, privacy: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {privacyTypes.slice(1).map(privacy => (
                              <SelectItem key={privacy.value} value={privacy.value}>
                                {privacy.label}
                              </SelectItem>
                            ))}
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
                        value={newClub.maxMembers}
                        onChange={(e) => setNewClub({ ...newClub, maxMembers: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="guidelines">Club Guidelines (Optional)</Label>
                      <Textarea
                        id="guidelines"
                        placeholder="Set expectations and rules for club members"
                        value={newClub.guidelines}
                        onChange={(e) => setNewClub({ ...newClub, guidelines: e.target.value })}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleCreateClub} 
                        disabled={createClubMutation.isPending}
                        style={{ 
                          backgroundColor: 'hsl(var(--primary))', 
                          color: 'hsl(var(--primary-foreground))',
                          border: 'none'
                        }}
                      >
                        {createClubMutation.isPending ? "Creating..." : "Create Club"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
            {activeTab === "my-clubs" && (
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    style={{ 
                      backgroundColor: 'hsl(var(--primary))', 
                      color: 'hsl(var(--primary-foreground))',
                      border: 'none'
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Create Book Club</span>
                    <span className="sm:hidden">Create Club</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Book Club</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label htmlFor="club-name-2">Club Name</Label>
                      <Input
                        id="club-name-2"
                        placeholder="Enter a memorable club name"
                        value={newClub.name}
                        onChange={(e) => setNewClub({ ...newClub, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="club-description-2">Description</Label>
                      <Textarea
                        id="club-description-2"
                        placeholder="Describe your club's focus and goals"
                        value={newClub.description}
                        onChange={(e) => setNewClub({ ...newClub, description: e.target.value })}
                        className="min-h-[100px]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Category</Label>
                        <Select value={newClub.category} onValueChange={(value) => setNewClub({ ...newClub, category: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.slice(1).map(cat => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Privacy</Label>
                        <Select value={newClub.privacy} onValueChange={(value) => setNewClub({ ...newClub, privacy: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {privacyTypes.slice(1).map(privacy => (
                              <SelectItem key={privacy.value} value={privacy.value}>
                                {privacy.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="max-members-2">Maximum Members</Label>
                      <Input
                        id="max-members-2"
                        type="number"
                        min="5"
                        max="500"
                        value={newClub.maxMembers}
                        onChange={(e) => setNewClub({ ...newClub, maxMembers: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="guidelines-2">Club Guidelines (Optional)</Label>
                      <Textarea
                        id="guidelines-2"
                        placeholder="Set expectations and rules for club members"
                        value={newClub.guidelines}
                        onChange={(e) => setNewClub({ ...newClub, guidelines: e.target.value })}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleCreateClub} 
                        disabled={createClubMutation.isPending}
                        style={{ 
                          backgroundColor: 'hsl(var(--primary))', 
                          color: 'hsl(var(--primary-foreground))',
                          border: 'none'
                        }}
                      >
                        {createClubMutation.isPending ? "Creating..." : "Create Club"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
            {activeTab === "discussions" && (
              <Button variant="outline" className="bg-background text-foreground border-border hover:bg-muted">
                <MessageCircle className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Start Discussion</span>
                <span className="sm:hidden">New Discussion</span>
              </Button>
            )}
            {activeTab === "events" && (
              <Button variant="outline" className="bg-background text-foreground border-border hover:bg-muted">
                <Calendar className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Create Event</span>
                <span className="sm:hidden">New Event</span>
              </Button>
            )}
          </div>
        </div>

        <TabsContent value="browse" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Discover Book Clubs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search clubs by name, description, or current book..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedPrivacy} onValueChange={setSelectedPrivacy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {privacyTypes.map(privacy => (
                      <SelectItem key={privacy.value} value={privacy.value}>
                        {privacy.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Club Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-full mb-4"></div>
                    <div className="h-8 bg-muted rounded w-20"></div>
                  </CardContent>
                </Card>
              ))
            ) : clubs.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Clubs Found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? "Try adjusting your search criteria" : "Be the first to create a book club!"}
                </p>
                <Button 
                  onClick={() => setIsCreateDialogOpen(true)} 
                  style={{ 
                    backgroundColor: 'hsl(var(--primary))', 
                    color: 'hsl(var(--primary-foreground))',
                    border: 'none'
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Club
                </Button>
              </div>
            ) : (
              clubs.map((club: BookClub) => {
                const PrivacyIcon = getPrivacyIcon(club.privacy);
                return (
                  <Card key={club.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <Link href={`/book-clubs/${club.id}`}>
                            <h3 className="text-base sm:text-lg font-semibold hover:text-primary cursor-pointer mb-2 line-clamp-2">
                              {club.name}
                            </h3>
                          </Link>
                          <p className="text-sm text-muted-foreground line-clamp-3 mb-3 leading-relaxed">
                            {club.description}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-4">
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <PrivacyIcon className="h-3 w-3" />
                          {club.privacy.replace('_', ' ')}
                        </Badge>
                        <Badge variant="outline">
                          {club.category.replace('_', ' ')}
                        </Badge>
                        {club.status === 'active' && (
                          <Badge variant="default">Active</Badge>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {club.memberCount} members
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {new Date(club.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        {!club.isUserMember ? (
                          <Button 
                            className="flex-1" 
                            style={{ 
                              backgroundColor: 'hsl(var(--primary))', 
                              color: 'hsl(var(--primary-foreground))',
                              border: 'none'
                            }}
                            onClick={() => joinClubMutation.mutate(club.id)}
                            disabled={joinClubMutation.isPending}
                          >
                            {joinClubMutation.isPending ? "Joining..." : "Join Club"}
                          </Button>
                        ) : (
                          <Badge variant="default" className="flex-1 justify-center py-2">
                            <UserCheck className="h-4 w-4 mr-1" />
                            {club.userRole ? club.userRole.charAt(0).toUpperCase() + club.userRole.slice(1) : 'Member'}
                          </Badge>
                        )}
                        <Link href={`/book-clubs/${club.id}`}>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            style={{ 
                              backgroundColor: 'hsl(var(--background))', 
                              color: 'hsl(var(--foreground))',
                              borderColor: 'hsl(var(--border))'
                            }}
                          >
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="my-clubs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                My Book Clubs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {clubs.filter((club: BookClub) => club.isUserMember).map((club: BookClub) => {
                  return (
                    <Card key={club.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <Link href={`/book-clubs/${club.id}`}>
                              <h3 className="text-lg font-semibold hover:text-primary cursor-pointer mb-2">
                                {club.name}
                              </h3>
                            </Link>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {club.description}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 mb-4">
                          <Badge variant="default" className="flex items-center gap-1">
                            <UserCheck className="h-3 w-3" />
                            {club.userRole ? club.userRole.charAt(0).toUpperCase() + club.userRole.slice(1) : 'Member'}
                          </Badge>
                          <Badge variant="outline">
                            {club.category.replace('_', ' ')}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {club.memberCount} members
                          </span>
                          <span className="flex items-center gap-1">
                            <Activity className="h-4 w-4" />
                            Active
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <Link href={`/book-clubs/${club.id}`} className="flex-1">
                            <Button 
                              className="w-full"
                              style={{ 
                                backgroundColor: 'hsl(var(--primary))', 
                                color: 'hsl(var(--primary-foreground))',
                                border: 'none'
                              }}
                            >
                              View Club
                              <ArrowRight className="h-4 w-4 ml-1" />
                            </Button>
                          </Link>
                          {(club.userRole === 'admin' || club.userRole === 'moderator') && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              style={{ 
                                backgroundColor: 'hsl(var(--background))', 
                                color: 'hsl(var(--foreground))',
                                borderColor: 'hsl(var(--border))'
                              }}
                            >
                              <Settings className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              {clubs.filter((club: BookClub) => club.isUserMember).length === 0 && (
                <div className="text-center py-12">
                  <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Clubs Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Join some book clubs to start your collaborative reading journey!
                  </p>
                  <Button 
                    onClick={() => setActiveTab('browse')} 
                    style={{ 
                      backgroundColor: 'hsl(var(--primary))', 
                      color: 'hsl(var(--primary-foreground))',
                      border: 'none'
                    }}
                  >
                    Browse Clubs
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discussions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Recent Discussions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    id: 1,
                    club: "Classic Literature Society",
                    title: "What did you think of Elizabeth's first impression of Darcy?",
                    author: "Alice Cooper",
                    replies: 15,
                    time: "2 hours ago",
                    type: "chapter"
                  },
                  {
                    id: 2,
                    club: "Science Fiction Explorers",
                    title: "The philosophy behind AI consciousness in this novel",
                    author: "Bob Wilson",
                    replies: 8,
                    time: "5 hours ago",
                    type: "general"
                  },
                  {
                    id: 3,
                    club: "Mystery & Thriller Book Club",
                    title: "Did anyone else guess the killer in Chapter 3?",
                    author: "Carol Davis",
                    replies: 22,
                    time: "1 day ago",
                    type: "spoiler"
                  }
                ].map((discussion) => (
                  <div key={discussion.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            {discussion.club}
                          </Badge>
                          <Badge variant={
                            discussion.type === 'chapter' ? 'default' :
                            discussion.type === 'spoiler' ? 'destructive' : 'secondary'
                          } className="text-xs">
                            {discussion.type}
                          </Badge>
                        </div>
                        <h4 className="font-semibold hover:text-primary cursor-pointer mb-1" onClick={() => window.location.href = `/book-clubs/discussions/${discussion.id}`}>
                          {discussion.title}
                        </h4>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>by {discussion.author}</span>
                          <span className="flex items-center gap-1">
                            <MessageCircle className="h-3 w-3" />
                            {discussion.replies} replies
                          </span>
                          <span>{discussion.time}</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => window.location.href = `/book-clubs/discussions/${discussion.id}`}>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    id: 1,
                    club: "Classic Literature Society",
                    title: "Chapter 5-7 Discussion",
                    type: "discussion",
                    date: "Tomorrow, 7:00 PM",
                    attendees: 8,
                    rsvp: "attending"
                  },
                  {
                    id: 2,
                    club: "Science Fiction Explorers",
                    title: "Reading Marathon: Foundation Series",
                    type: "reading_marathon",
                    date: "Saturday, 2:00 PM",
                    attendees: 12,
                    rsvp: "maybe"
                  },
                  {
                    id: 3,
                    club: "Contemporary Fiction Circle",
                    title: "Author Q&A with Sarah Chen",
                    type: "author_qa",
                    date: "Next Tuesday, 6:30 PM",
                    attendees: 25,
                    rsvp: null
                  }
                ].map((event) => (
                  <div key={event.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            {event.club}
                          </Badge>
                          <Badge variant={
                            event.type === 'author_qa' ? 'default' :
                            event.type === 'reading_marathon' ? 'secondary' : 'outline'
                          } className="text-xs">
                            {event.type.replace('_', ' ')}
                          </Badge>
                        </div>
                        <h4 className="font-semibold mb-1">{event.title}</h4>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {event.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {event.attendees} attending
                          </span>
                          {event.rsvp && (
                            <Badge variant={event.rsvp === 'attending' ? 'default' : 'secondary'} className="text-xs">
                              {event.rsvp}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!event.rsvp && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            style={{ 
                              backgroundColor: 'hsl(var(--background))', 
                              color: 'hsl(var(--foreground))',
                              borderColor: 'hsl(var(--border))'
                            }}
                            onClick={() => {
                              // RSVP functionality - could be a mutation or state update
                              console.log(`RSVP for event ${event.id}`);
                            }}
                          >
                            RSVP
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => window.location.href = `/book-clubs/events/${event.id}`}>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}