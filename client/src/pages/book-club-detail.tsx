import { useState } from "react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ClubDiscussionForum } from "@/components/club-discussion-forum";
import { ClubEventsManager } from "@/components/club-events-manager";
import { ReadingProgressTracker } from "@/components/reading-progress-tracker";
import { 
  Users, 
  BookOpen, 
  Calendar, 
  MessageCircle,
  Settings,
  TrendingUp,
  Star,
  Clock,
  Globe,
  Lock,
  UserCheck,
  Award,
  Target,
  Activity,
  BarChart3,
  Heart,
  Bookmark,
  ChevronRight,
  Home,
  ArrowLeft
} from "lucide-react";

interface BookClub {
  id: number;
  name: string;
  description: string;
  privacy: string;
  category: string;
  maxMembers: number;
  memberCount: number;
  creatorId: string;
  currentBookId?: number;
  status: string;
  readingSchedule?: any;
  guidelines: string;
  createdAt: string;
  isUserMember: boolean;
  userRole?: string;
  currentBook?: {
    id: number;
    title: string;
    author: string;
    totalPages: number;
  };
}

export default function BookClubDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("overview");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State for triggering component actions
  const [triggerNewDiscussion, setTriggerNewDiscussion] = useState(false);
  const [triggerNewEvent, setTriggerNewEvent] = useState(false);
  const [triggerProgressUpdate, setTriggerProgressUpdate] = useState(false);

  // Fetch club details
  const { data: club, isLoading } = useQuery({
    queryKey: ['/api/book-clubs', parseInt(id!)],
    queryFn: async () => {
      const response = await fetch(`/api/book-clubs/${id}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch club details');
      return response.json();
    },
    enabled: !!id
  });

  // Join/Leave club mutation
  const joinLeaveMutation = useMutation({
    mutationFn: async (action: 'join' | 'leave') => {
      const response = await fetch(`/api/book-clubs/${id}/${action}`, {
        method: 'POST',
        credentials: 'include'
      });
      if (!response.ok) throw new Error(`Failed to ${action} club`);
      return response.json();
    },
    onSuccess: (data, action) => {
      toast({ 
        title: action === 'join' ? "Joined Club!" : "Left Club",
        description: action === 'join' ? "Welcome to the book club!" : "You have left the book club."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', parseInt(id!)] });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to update membership",
        variant: "destructive" 
      });
    }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading book club details...</p>
        </div>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Book Club Not Found</h2>
            <p className="text-muted-foreground">The book club you're looking for doesn't exist or you don't have access to it.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getPrivacyIcon = (privacy: string) => {
    switch (privacy) {
      case 'public': return Globe;
      case 'private': return Lock;
      case 'invite_only': return UserCheck;
      default: return Globe;
    }
  };

  const PrivacyIcon = getPrivacyIcon(club.privacy);

  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Navigation Header */}
      <div className="flex items-center gap-2 sm:gap-4 pb-3 sm:pb-4 border-b overflow-x-auto">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="gap-1 sm:gap-2 min-h-[44px] px-2 sm:px-3 flex-shrink-0">
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Button>
        </Link>
        <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
        <Link href="/book-clubs">
          <Button variant="ghost" size="sm" className="gap-1 sm:gap-2 min-h-[44px] px-2 sm:px-3 flex-shrink-0">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Book Clubs</span>
          </Button>
        </Link>
        <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
        <span className="text-sm sm:text-base text-muted-foreground truncate">{club?.name || 'Loading...'}</span>
      </div>

      {/* Club Header */}
      <Card>
        <CardContent className="p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 sm:gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 sm:gap-3 mb-4">
                <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                <div>
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">{club.name}</h1>
                  <div className="flex items-center gap-3 mt-2">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <PrivacyIcon className="h-3 w-3" />
                      {club.privacy.replace('_', ' ')}
                    </Badge>
                    <Badge variant="outline">
                      {club.category.replace('_', ' ')}
                    </Badge>
                    <Badge variant={club.status === 'active' ? 'default' : 'secondary'}>
                      {club.status}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
                {club.description}
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{club.memberCount}</span>
                  <span className="text-muted-foreground">/ {club.maxMembers} members</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    Created {new Date(club.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Active community</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {club.readingSchedule?.type || 'Flexible'} schedule
                  </span>
                </div>
              </div>

              {club.guidelines && (
                <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium mb-2">Club Guidelines</h4>
                  <p className="text-sm text-muted-foreground">{club.guidelines}</p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 lg:min-w-[200px]">
              {!club.isUserMember ? (
                <Button 
                  size="lg" 
                  onClick={() => joinLeaveMutation.mutate('join')}
                  disabled={joinLeaveMutation.isPending || club.memberCount >= club.maxMembers}
                  className="w-full"
                >
                  {joinLeaveMutation.isPending ? "Joining..." : 
                   club.memberCount >= club.maxMembers ? "Club Full" : "Join Club"}
                </Button>
              ) : (
                <div className="space-y-2">
                  <Badge variant="default" className="w-full justify-center py-2">
                    <UserCheck className="h-4 w-4 mr-1" />
                    {club.userRole?.charAt(0).toUpperCase() + club.userRole?.slice(1)}
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => joinLeaveMutation.mutate('leave')}
                    disabled={joinLeaveMutation.isPending}
                    className="w-full"
                  >
                    {joinLeaveMutation.isPending ? "Leaving..." : "Leave Club"}
                  </Button>
                </div>
              )}

              {club.isUserMember && (club.userRole === 'admin' || club.userRole === 'moderator') && (
                <Button variant="outline" size="sm" className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Manage Club
                </Button>
              )}
            </div>
          </div>

          {/* Progress Bar for Club Capacity */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Member Capacity</span>
              <span className="font-medium">{Math.round((club.memberCount / club.maxMembers) * 100)}%</span>
            </div>
            <Progress value={(club.memberCount / club.maxMembers) * 100} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Current Book Reading Section */}
      {club.currentBook && club.isUserMember && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Currently Reading
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-1">{club.currentBook.title}</h3>
                <p className="text-muted-foreground mb-2">by {club.currentBook.author}</p>
                <p className="text-sm text-muted-foreground">{club.currentBook.totalPages} pages</p>
                
                {club.readingSchedule && (
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Schedule:</span>
                      <p className="font-medium">{club.readingSchedule.pagesPerWeek} pages/week</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Current Week:</span>
                      <p className="font-medium">Week {club.readingSchedule.currentWeek}</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Bookmark className="h-4 w-4 mr-2" />
                  Bookmark
                </Button>
                <Button variant="outline" size="sm">
                  <Heart className="h-4 w-4 mr-2" />
                  Like
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <TabsList className="grid w-full sm:w-auto grid-cols-2 lg:grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="discussions">Discussions</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Context-Specific Action Buttons */}
          {club.isUserMember && (
            <div className="flex gap-2">
              {activeTab === "discussions" && (
                <Button 
                  className="flex-1 sm:flex-none"
                  onClick={() => setTriggerNewDiscussion(true)}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Start Discussion</span>
                  <span className="sm:hidden">New Discussion</span>
                </Button>
              )}
              {activeTab === "events" && (
                <Button 
                  className="flex-1 sm:flex-none"
                  onClick={() => setTriggerNewEvent(true)}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Create Event</span>
                  <span className="sm:hidden">New Event</span>
                </Button>
              )}
              {activeTab === "progress" && (
                <Button 
                  variant="outline" 
                  className="flex-1 sm:flex-none"
                  onClick={() => setTriggerProgressUpdate(true)}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Update Progress</span>
                  <span className="sm:hidden">Update</span>
                </Button>
              )}
              {activeTab === "analytics" && (club.userRole === 'admin' || club.userRole === 'moderator') && (
                <Button variant="outline" className="flex-1 sm:flex-none">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Export Data</span>
                  <span className="sm:hidden">Export</span>
                </Button>
              )}
              {activeTab === "overview" && (
                <Button variant="outline" className="flex-1 sm:flex-none">
                  <Users className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Invite Members</span>
                  <span className="sm:hidden">Invite</span>
                </Button>
              )}
            </div>
          )}
        </div>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <MessageCircle className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                <div className="text-2xl font-bold">24</div>
                <div className="text-sm text-muted-foreground">Active Discussions</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Calendar className="h-8 w-8 text-green-600 mx-auto mb-3" />
                <div className="text-2xl font-bold">3</div>
                <div className="text-sm text-muted-foreground">Upcoming Events</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-3" />
                <div className="text-2xl font-bold">67%</div>
                <div className="text-sm text-muted-foreground">Avg. Progress</div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { user: "Alice Cooper", action: "started a discussion", target: "Chapter 5 Analysis", time: "2 hours ago" },
                  { user: "Bob Wilson", action: "joined the reading marathon", target: "Weekend Session", time: "5 hours ago" },
                  { user: "Carol Davis", action: "updated reading progress", target: "85% complete", time: "1 day ago" },
                  { user: "David Miller", action: "replied to", target: "Character Development Discussion", time: "2 days ago" }
                ].map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm">
                          <span className="font-medium">{activity.user}</span> {activity.action}{" "}
                          <span className="font-medium">{activity.target}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discussions" className="space-y-6">
          <ClubDiscussionForum 
            clubId={club.id} 
            userRole={club.userRole} 
            isUserMember={club.isUserMember} 
          />
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <ClubEventsManager 
            clubId={club.id} 
            userRole={club.userRole} 
            isUserMember={club.isUserMember} 
          />
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <ReadingProgressTracker
            clubId={club.id}
            currentBook={club.currentBook}
            readingSchedule={club.readingSchedule}
            userProgress={75}
            isUserMember={club.isUserMember}
          />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Club Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">89%</div>
                  <div className="text-sm text-muted-foreground">Engagement Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">42</div>
                  <div className="text-sm text-muted-foreground">Posts This Month</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">15</div>
                  <div className="text-sm text-muted-foreground">Active Members</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">8.4</div>
                  <div className="text-sm text-muted-foreground">Avg. Session Time</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}