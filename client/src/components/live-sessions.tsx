import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from "date-fns";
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
  Filter
} from "lucide-react";

interface LiveSession {
  id: number;
  title: string;
  description?: string;
  scheduledTime: string;
  duration: number;
  attendeeCount: number;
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
}

interface CreateSessionForm {
  title: string;
  description: string;
  scheduledTime: string;
  duration: number;
  maxAttendees?: number;
  bookId?: number;
}

export function LiveSessions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<LiveSession | null>(null);

  // Get user's books for session creation
  const { data: authorBooks = [] } = useQuery<any[]>({
    queryKey: ["/api/author/books"],
    enabled: !!user?.isAuthor,
  });

  // Get live sessions
  const { data: liveSessions = [], isLoading: sessionsLoading } = useQuery<any[]>({
    queryKey: ["/api/live-sessions", user?.id],
  });

  const createSessionMutation = useMutation({
    mutationFn: (sessionData: CreateSessionForm) => 
      apiRequest("POST", "/api/live-sessions", sessionData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/live-sessions"] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Session Created",
        description: "Your live session has been scheduled successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create session",
        variant: "destructive",
      });
    },
  });

  const updateAttendeeMutation = useMutation({
    mutationFn: ({ sessionId, attendeeCount }: { sessionId: number; attendeeCount: number }) =>
      apiRequest("PATCH", `/api/live-sessions/${sessionId}/attendees`, { attendeeCount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/live-sessions"] });
    },
  });

  const handleCreateSession = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const sessionData: CreateSessionForm = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      scheduledTime: formData.get("scheduledTime") as string,
      duration: parseInt(formData.get("duration") as string),
      maxAttendees: formData.get("maxAttendees") ? parseInt(formData.get("maxAttendees") as string) : undefined,
      bookId: formData.get("bookId") ? parseInt(formData.get("bookId") as string) : undefined,
    };

    createSessionMutation.mutate(sessionData);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "scheduled":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "live":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "completed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  if (sessionsLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Live Sessions</h2>
          <p className="text-gray-600 dark:text-gray-400">Schedule and manage live sessions with your readers</p>
        </div>
        
        {user?.isAuthor && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Schedule Session
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Schedule Live Session</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateSession} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Session Title</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="Enter session title"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="What will you discuss in this session?"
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
                      <SelectItem value="">No specific book</SelectItem>
                      {authorBooks.map((book: any) => (
                        <SelectItem key={book.id} value={book.id.toString()}>
                          {book.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="scheduledTime">Date & Time</Label>
                    <Input
                      id="scheduledTime"
                      name="scheduledTime"
                      type="datetime-local"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      name="duration"
                      type="number"
                      placeholder="60"
                      min="15"
                      max="240"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="maxAttendees">Max Attendees (Optional)</Label>
                  <Input
                    id="maxAttendees"
                    name="maxAttendees"
                    type="number"
                    placeholder="Unlimited"
                    min="1"
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createSessionMutation.isPending}>
                    {createSessionMutation.isPending ? "Creating..." : "Schedule Session"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {liveSessions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No Live Sessions Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {user?.isAuthor 
                ? "Schedule your first live session to connect with your readers."
                : "No upcoming live sessions at the moment."
              }
            </p>
            {user?.isAuthor && (
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Schedule Your First Session
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {liveSessions.map((session: LiveSession) => (
            <Card key={session.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{session.title}</CardTitle>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {format(new Date(session.scheduledTime), "MMM dd, yyyy")}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {format(new Date(session.scheduledTime), "h:mm a")}
                      </div>
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        {session.attendeeCount}
                        {session.maxAttendees && ` / ${session.maxAttendees}`}
                      </div>
                    </div>
                  </div>
                  <Badge className={getStatusColor(session.status)}>
                    {session.status}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                {session.description && (
                  <p className="text-gray-600 dark:text-gray-400 mb-3">
                    {session.description}
                  </p>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Host: {session.author.firstName} {session.author.lastName}
                    </div>
                    {session.book && (
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Book: {session.book.title}
                      </div>
                    )}
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Duration: {session.duration} minutes
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    {session.status === "live" && (
                      <Button size="sm" className="bg-red-600 hover:bg-red-700">
                        <Video className="w-4 h-4 mr-2" />
                        Join Live
                      </Button>
                    )}
                    {session.status === "scheduled" && (
                      <Button size="sm" variant="outline">
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    )}
                    {user?.isAuthor && user.id === session.author.id && (
                      <Button size="sm" variant="outline">
                        <Edit className="w-4 h-4 mr-2" />
                        Manage
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}