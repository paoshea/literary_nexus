import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format, formatDistanceToNow, isPast as isDatePast, isToday, isTomorrow } from "date-fns";
import { 
  Calendar, 
  Clock, 
  Users, 
  Video, 
  Plus,
  Eye,
  Edit,
  Trash2,
  Bell,
  Settings,
  Play,
  BookOpen,
  MessageSquare,
  Star,
  Filter,
  ChevronRight,
  User
} from "lucide-react";

interface LiveSession {
  id: number;
  title: string;
  description?: string;
  scheduledAt: string;
  duration: number;
  currentAttendees: number;
  maxAttendees?: number;
  status: string;
  bookId?: number;
  book?: {
    id: number;
    title: string;
  };
  author: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  sessionUrl?: string;
}

interface SessionCardProps {
  session: LiveSession;
  user: any;
  onJoin?: (sessionId: number) => void;
  onEdit?: (session: LiveSession) => void;
  onDelete?: (sessionId: number) => void;
  isPast?: boolean;
}

function SessionCard({ session, user, onJoin, onEdit, onDelete, isPast = false }: SessionCardProps) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const getSessionStatus = () => {
    const sessionTime = new Date(session.scheduledAt);
    const now = new Date();
    const endTime = new Date(sessionTime.getTime() + session.duration * 60000);

    if (session.status === "live" || (now >= sessionTime && now <= endTime)) {
      return { status: "live", label: "Live Now", color: "bg-red-600 text-white animate-pulse" };
    } else if (now < sessionTime) {
      return { status: "scheduled", label: "Scheduled", color: "bg-blue-100 text-blue-800" };
    } else {
      return { status: "ended", label: "Ended", color: "bg-gray-100 text-gray-800" };
    }
  };

  const getTimeDisplay = () => {
    const sessionTime = new Date(session.scheduledAt);
    
    if (isToday(sessionTime)) {
      return `Today at ${format(sessionTime, "h:mm a")}`;
    } else if (isTomorrow(sessionTime)) {
      return `Tomorrow at ${format(sessionTime, "h:mm a")}`;
    } else if (isDatePast(sessionTime)) {
      return `${formatDistanceToNow(sessionTime)} ago`;
    } else {
      return format(sessionTime, "MMM d 'at' h:mm a");
    }
  };

  const sessionStatus = getSessionStatus();
  const isAuthor = user?.isAuthor && user.id === session.author.id;

  return (
    <Card className={`hover:shadow-lg transition-all duration-200 ${sessionStatus.status === 'live' ? 'ring-2 ring-red-500' : ''} ${isMobile ? 'mx-2' : ''}`}>
      <CardHeader className={`${isMobile ? 'pb-2 px-4 pt-4' : 'pb-3'}`}>
        <div className={`flex ${isMobile ? 'flex-col space-y-2' : 'justify-between items-start'}`}>
          <div className="flex-1">
            <div className={`flex ${isMobile ? 'flex-col space-y-2' : 'items-center space-x-3 mb-2'}`}>
              <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'}`}>{session.title}</CardTitle>
              <Badge className={`${sessionStatus.color} ${isMobile ? 'self-start' : ''}`}>
                {sessionStatus.label}
              </Badge>
            </div>
            
            <div className={`flex ${isMobile ? 'flex-col space-y-1' : 'items-center space-x-4'} text-sm text-gray-600 dark:text-gray-400`}>
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {getTimeDisplay()}
              </div>
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                {session.duration} min
              </div>
              <div className="flex items-center">
                <Users className="w-4 h-4 mr-1" />
                {session.currentAttendees}{session.maxAttendees ? `/${session.maxAttendees}` : ""}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {session.description && (
          <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-2">
            {session.description}
          </p>
        )}
        
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <User className="w-4 h-4 mr-1" />
              {session.author.firstName} {session.author.lastName}
            </div>
            {session.book && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <BookOpen className="w-4 h-4 mr-1" />
                {session.book.title}
              </div>
            )}
          </div>
          
          <div className="flex space-x-2">
            {sessionStatus.status === "live" && (
              <Button 
                size="sm" 
                className="bg-red-600 hover:bg-red-700"
                onClick={() => onJoin && onJoin(session.id)}
              >
                <Video className="w-4 h-4 mr-2" />
                Join Live
              </Button>
            )}
            
            {sessionStatus.status === "scheduled" && !isAuthor && (
              <Button size="sm" variant="outline">
                <Bell className="w-4 h-4 mr-2" />
                Remind Me
              </Button>
            )}

            {sessionStatus.status === "scheduled" && (
              <Button size="sm" variant="outline">
                <Eye className="w-4 h-4 mr-2" />
                Details
              </Button>
            )}
            
            {isAuthor && !isPast && (
              <>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => onEdit && onEdit(session)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Session</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this live session? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => onDelete && onDelete(session.id)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MySessionsTab({ 
  sessions, 
  onEdit, 
  onDelete, 
  onCreate 
}: { 
  sessions: LiveSession[], 
  onEdit: (session: LiveSession) => void,
  onDelete: (sessionId: number) => void,
  onCreate: () => void 
}) {
  const upcomingSessions = sessions.filter(session => {
    const sessionTime = new Date(session.scheduledAt);
    return sessionTime > new Date() || session.status === "live";
  });

  const pastSessions = sessions.filter(session => {
    const sessionTime = new Date(session.scheduledAt);
    const endTime = new Date(sessionTime.getTime() + session.duration * 60000);
    return endTime < new Date() && session.status !== "live";
  });

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Upcoming</p>
                <p className="text-2xl font-bold">{upcomingSessions.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Attendees</p>
                <p className="text-2xl font-bold">
                  {sessions.reduce((total, session) => total + session.currentAttendees, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Video className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-2xl font-bold">{pastSessions.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {sessions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No Sessions Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start connecting with your readers by scheduling your first live session.
            </p>
            <Button onClick={onCreate}>
              <Plus className="w-4 h-4 mr-2" />
              Schedule Your First Session
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {upcomingSessions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Upcoming Sessions ({upcomingSessions.length})
              </h3>
              <div className="space-y-4">
                {upcomingSessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    user={{ isAuthor: true, id: session.author.id }}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            </div>
          )}

          {pastSessions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Past Sessions ({pastSessions.length})
              </h3>
              <div className="space-y-4">
                {pastSessions.slice(0, 5).map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    user={{ isAuthor: true, id: session.author.id }}
                    isPast={true}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function EnhancedLiveSessions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<LiveSession | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [activeTab, setActiveTab] = useState(user?.isAuthor ? "my-sessions" : "discover");

  const { data: liveSessions = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/live-sessions"],
  });

  const { data: userBooks = [] } = useQuery<any[]>({
    queryKey: ["/api/author/books"],
    enabled: !!user?.isAuthor,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      const response = await apiRequest("POST", "/api/live-sessions", sessionData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/live-sessions"] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Session scheduled",
        description: "Your live session has been scheduled successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to schedule session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateSessionMutation = useMutation({
    mutationFn: async ({ id, ...sessionData }: any) => {
      const response = await apiRequest("PUT", `/api/live-sessions/${id}`, sessionData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/live-sessions"] });
      setIsEditDialogOpen(false);
      setEditingSession(null);
      toast({
        title: "Session updated",
        description: "Your live session has been updated successfully.",
      });
    },
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      await apiRequest("DELETE", `/api/live-sessions/${sessionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/live-sessions"] });
      toast({
        title: "Session deleted",
        description: "The live session has been deleted.",
      });
    },
  });

  const joinSessionMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      const response = await apiRequest("POST", `/api/live-sessions/${sessionId}/join`);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.sessionUrl) {
        window.open(data.sessionUrl, '_blank');
      }
      queryClient.invalidateQueries({ queryKey: ["/api/live-sessions"] });
    },
  });

  const handleCreateSession = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const bookIdValue = formData.get("bookId") as string;
    const sessionData = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      scheduledAt: formData.get("scheduledAt") as string,
      duration: parseInt(formData.get("duration") as string),
      maxAttendees: formData.get("maxAttendees") ? parseInt(formData.get("maxAttendees") as string) : undefined,
      bookId: bookIdValue && bookIdValue !== "none" ? parseInt(bookIdValue) : undefined,
    };

    createSessionMutation.mutate(sessionData);
  };

  const handleUpdateSession = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingSession) return;

    const formData = new FormData(e.currentTarget);
    
    const bookIdValue = formData.get("bookId") as string;
    const sessionData = {
      id: editingSession.id,
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      scheduledAt: formData.get("scheduledAt") as string,
      duration: parseInt(formData.get("duration") as string),
      maxAttendees: formData.get("maxAttendees") ? parseInt(formData.get("maxAttendees") as string) : undefined,
      bookId: bookIdValue && bookIdValue !== "none" ? parseInt(bookIdValue) : undefined,
    };

    updateSessionMutation.mutate(sessionData);
  };

  const handleEditSession = (session: LiveSession) => {
    setEditingSession(session);
    setIsEditDialogOpen(true);
  };

  const handleDeleteSession = (sessionId: number) => {
    deleteSessionMutation.mutate(sessionId);
  };

  const handleJoinSession = (sessionId: number) => {
    joinSessionMutation.mutate(sessionId);
  };

  const filteredSessions = liveSessions.filter((session: LiveSession) => {
    if (activeTab === "my-sessions" && user?.isAuthor) {
      return session.author.id === user.id;
    }
    if (filterStatus !== "all") {
      const sessionTime = new Date(session.scheduledAt);
      const now = new Date();
      const endTime = new Date(sessionTime.getTime() + session.duration * 60000);

      if (filterStatus === "live") {
        return session.status === "live" || (now >= sessionTime && now <= endTime);
      } else if (filterStatus === "scheduled") {
        return now < sessionTime;
      } else if (filterStatus === "ended") {
        return endTime < now;
      }
    }
    return true;
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Live Sessions</h2>
          <p className="text-gray-600 dark:text-gray-400">
            {user?.isAuthor ? "Schedule and manage live sessions with your readers" : "Discover and join live sessions with your favorite authors"}
          </p>
        </div>
        
        {user?.isAuthor && (
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Schedule Session
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="discover">Discover Sessions</TabsTrigger>
            {user?.isAuthor && <TabsTrigger value="my-sessions">My Sessions</TabsTrigger>}
          </TabsList>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sessions</SelectItem>
                <SelectItem value="live">Live Now</SelectItem>
                <SelectItem value="scheduled">Upcoming</SelectItem>
                <SelectItem value="ended">Past</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="discover">
          {filteredSessions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  No Sessions Found
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  There are no live sessions available at the moment.
                </p>
                <Button variant="outline">
                  <Bell className="w-4 h-4 mr-2" />
                  Get Notified
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredSessions.map((session: LiveSession) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  user={user}
                  onJoin={handleJoinSession}
                  onEdit={user?.isAuthor && user.id === session.author.id ? handleEditSession : undefined}
                  onDelete={user?.isAuthor && user.id === session.author.id ? handleDeleteSession : undefined}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {user?.isAuthor && (
          <TabsContent value="my-sessions">
            <MySessionsTab 
              sessions={filteredSessions}
              onEdit={handleEditSession}
              onDelete={handleDeleteSession}
              onCreate={() => setIsCreateDialogOpen(true)}
            />
          </TabsContent>
        )}
      </Tabs>

      {/* Create Session Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto" aria-describedby="dialog-description">
          <DialogHeader>
            <DialogTitle>Schedule Live Session</DialogTitle>
            <p id="dialog-description" className="text-sm text-muted-foreground mt-2">
              Create a new live session to connect with your readers in real-time.
            </p>
          </DialogHeader>
          <form onSubmit={handleCreateSession} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Session Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., Book Discussion: Chapter 5"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="What will you discuss in this session?"
                className="resize-none"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bookId">Related Book (Optional)</Label>
              <Select name="bookId">
                <SelectTrigger>
                  <SelectValue placeholder="Select a book" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No specific book</SelectItem>
                  {userBooks.map((book: any) => (
                    <SelectItem key={book.id} value={book.id.toString()}>
                      {book.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="scheduledAt">Date & Time</Label>
              <Input
                id="scheduledAt"
                name="scheduledAt"
                type="datetime-local"
                min={new Date().toISOString().slice(0, 16)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Select name="duration" defaultValue="60">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="90">1.5 hours</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="maxAttendees">Max Attendees (Optional)</Label>
              <Input
                id="maxAttendees"
                name="maxAttendees"
                type="number"
                placeholder="Leave empty for unlimited"
                min="1"
                max="1000"
              />
            </div>
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createSessionMutation.isPending}>
                {createSessionMutation.isPending ? "Scheduling..." : "Schedule Session"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Session Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Live Session</DialogTitle>
          </DialogHeader>
          {editingSession && (
            <form onSubmit={handleUpdateSession} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Session Title</Label>
                <Input
                  id="edit-title"
                  name="title"
                  defaultValue={editingSession.title}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  defaultValue={editingSession.description || ""}
                  className="resize-none"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-bookId">Related Book</Label>
                <Select name="bookId" defaultValue={editingSession.bookId?.toString() || "none"}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No specific book</SelectItem>
                    {userBooks.map((book: any) => (
                      <SelectItem key={book.id} value={book.id.toString()}>
                        {book.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-scheduledAt">Date & Time</Label>
                <Input
                  id="edit-scheduledAt"
                  name="scheduledAt"
                  type="datetime-local"
                  defaultValue={new Date(editingSession.scheduledAt).toISOString().slice(0, 16)}
                  min={new Date().toISOString().slice(0, 16)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-duration">Duration</Label>
                <Select name="duration" defaultValue={editingSession.duration.toString()}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-maxAttendees">Max Attendees</Label>
                <Input
                  id="edit-maxAttendees"
                  name="maxAttendees"
                  type="number"
                  defaultValue={editingSession.maxAttendees || ""}
                  placeholder="Leave empty for unlimited"
                  min="1"
                  max="1000"
                />
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateSessionMutation.isPending}>
                  {updateSessionMutation.isPending ? "Updating..." : "Update Session"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}