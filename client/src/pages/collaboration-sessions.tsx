import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  Users, 
  Plus, 
  Clock, 
  FileText, 
  Play, 
  Pause, 
  CheckCircle2,
  Calendar,
  MessageSquare,
  Edit3,
  Crown,
  Eye
} from 'lucide-react';

interface CollaborationSessionSummary {
  id: string;
  bookId: number;
  bookTitle: string;
  chapterId: number;
  chapterTitle: string;
  sessionName: string;
  status: 'active' | 'paused' | 'completed';
  participants: number;
  maxParticipants: number;
  startTime: string;
  lastActivity: string;
  wordCount: number;
  isOwner: boolean;
}

export default function CollaborationSessionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newSession, setNewSession] = useState({
    sessionName: '',
    description: '',
    bookId: '',
    chapterId: '',
    maxParticipants: 5,
    isPublic: false
  });

  // Fetch collaboration sessions
  const { data: sessions, isLoading } = useQuery<CollaborationSessionSummary[]>({
    queryKey: ['/api/collaboration/sessions'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Create new session mutation
  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: typeof newSession) => {
      return apiRequest('POST', '/api/collaboration/sessions', sessionData);
    },
    onSuccess: () => {
      toast({
        title: "Session Created",
        description: "Your collaboration session has been created successfully",
      });
      setIsCreateDialogOpen(false);
      setNewSession({
        sessionName: '',
        description: '',
        bookId: '',
        chapterId: '',
        maxParticipants: 5,
        isPublic: false
      });
      queryClient.invalidateQueries({ queryKey: ['/api/collaboration/sessions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleCreateSession = () => {
    if (!newSession.sessionName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a session name",
        variant: "destructive",
      });
      return;
    }
    createSessionMutation.mutate(newSession);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'completed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Play className="h-3 w-3" />;
      case 'paused':
        return <Pause className="h-3 w-3" />;
      case 'completed':
        return <CheckCircle2 className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Collaboration Sessions</h1>
          <p className="text-muted-foreground">
            Join active writing sessions or create your own collaborative space
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Session
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create Collaboration Session</DialogTitle>
              <DialogDescription>
                Set up a new real-time writing collaboration session
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="sessionName">Session Name</Label>
                <Input
                  id="sessionName"
                  placeholder="Enter session name..."
                  value={newSession.sessionName}
                  onChange={(e) => setNewSession({ ...newSession, sessionName: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe what you'll be working on..."
                  value={newSession.description}
                  onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="maxParticipants">Max Participants</Label>
                <Select 
                  value={newSession.maxParticipants.toString()} 
                  onValueChange={(value) => setNewSession({ ...newSession, maxParticipants: parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 participants</SelectItem>
                    <SelectItem value="3">3 participants</SelectItem>
                    <SelectItem value="5">5 participants</SelectItem>
                    <SelectItem value="10">10 participants</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateSession} disabled={createSessionMutation.isPending}>
                {createSessionMutation.isPending ? 'Creating...' : 'Create Session'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Sessions Grid */}
      {sessions && sessions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session) => (
            <Card key={session.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate">{session.sessionName}</CardTitle>
                    <CardDescription className="text-sm">
                      {session.bookTitle} • {session.chapterTitle}
                    </CardDescription>
                  </div>
                  {session.isOwner && (
                    <Badge variant="outline" className="ml-2">
                      <Crown className="h-3 w-3 mr-1" />
                      Owner
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(session.status)}>
                    {getStatusIcon(session.status)}
                    <span className="ml-1 capitalize">{session.status}</span>
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Participants */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>{session.participants}/{session.maxParticipants} participants</span>
                </div>
                
                {/* Word Count */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  <span>{session.wordCount} words</span>
                </div>
                
                {/* Last Activity */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>
                    {session.lastActivity === session.startTime ? 
                      `Started ${new Date(session.startTime).toLocaleDateString()}` :
                      `Active ${new Date(session.lastActivity).toLocaleDateString()}`
                    }
                  </span>
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button asChild className="flex-1">
                    <Link href={`/collaboration/${session.id}`}>
                      {session.status === 'active' ? (
                        <>
                          <Edit3 className="h-4 w-4 mr-2" />
                          Join Session
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4 mr-2" />
                          View Session
                        </>
                      )}
                    </Link>
                  </Button>
                  
                  {session.status === 'active' && (
                    <Button variant="outline" size="sm">
                      <MessageSquare className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Collaboration Sessions</h3>
            <p className="text-muted-foreground mb-6">
              There are no active collaboration sessions right now. Create one to start writing with others!
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Session
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}