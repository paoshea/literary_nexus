import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  Users, 
  Edit3, 
  Save, 
  History, 
  MessageSquare, 
  Eye,
  Lock,
  Unlock,
  Clock,
  Palette,
  UserPlus,
  Send,
  FileText,
  CheckCircle2,
  AlertCircle,
  Wifi,
  WifiOff,
  RotateCcw
} from 'lucide-react';

interface CollaborationSession {
  id: string;
  bookId: number;
  chapterId: number;
  sessionName: string;
  description: string;
  status: 'active' | 'paused' | 'completed';
  createdBy: string;
  startTime: string;
  endTime?: string;
  maxParticipants: number;
  currentParticipants: number;
  isPublic: boolean;
  participants: SessionParticipant[];
  chapterContent: string;
  wordCount: number;
  versionHistory: VersionHistory[];
}

interface SessionParticipant {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
  role: 'owner' | 'editor' | 'commenter' | 'viewer';
  joinedAt: string;
  isActive: boolean;
  cursorPosition?: number;
  selectedText?: { start: number; end: number };
  status: 'writing' | 'reading' | 'idle';
  color: string;
}

interface VersionHistory {
  id: string;
  timestamp: string;
  authorId: string;
  authorName: string;
  changeType: 'addition' | 'deletion' | 'modification';
  content: string;
  wordCountDelta: number;
}

interface LiveEdit {
  id: string;
  userId: string;
  timestamp: string;
  operation: 'insert' | 'delete' | 'replace';
  position: number;
  content: string;
  length?: number;
}

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  message: string;
  timestamp: string;
  type: 'message' | 'system' | 'suggestion';
}

const COLLABORATION_COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'
];

export default function RealTimeCollaborationPage() {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [wsConnection, setWsConnection] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const lastEditRef = useRef<number>(0);

  // Real-time collaboration session data
  const { data: session, isLoading } = useQuery<CollaborationSession>({
    queryKey: ['/api/collaboration/sessions', sessionId],
    enabled: !!sessionId,
    refetchInterval: 5000,
  });

  // Chat messages
  const { data: chatMessages } = useQuery<ChatMessage[]>({
    queryKey: ['/api/collaboration/chat', sessionId],
    enabled: !!sessionId,
    refetchInterval: 2000,
  });

  // WebSocket connection management
  useEffect(() => {
    if (!sessionId || !user) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setIsConnected(true);
      ws.send(JSON.stringify({
        type: 'join_collaboration',
        sessionId,
        userId: user.id,
        userInfo: {
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl
        }
      }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
    };

    setWsConnection(ws);

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'leave_collaboration',
          sessionId,
          userId: user.id
        }));
      }
      ws.close();
    };
  }, [sessionId, user]);

  const handleWebSocketMessage = useCallback((data: any) => {
    switch (data.type) {
      case 'live_edit':
        handleLiveEdit(data.edit);
        break;
      case 'participant_joined':
        toast({
          title: "New Participant",
          description: `${data.participant.firstName} joined the session`,
        });
        queryClient.invalidateQueries({ queryKey: ['/api/collaboration/sessions', sessionId] });
        break;
      case 'participant_left':
        toast({
          title: "Participant Left",
          description: `${data.participant.firstName} left the session`,
        });
        queryClient.invalidateQueries({ queryKey: ['/api/collaboration/sessions', sessionId] });
        break;
      case 'cursor_position':
        updateParticipantCursor(data.userId, data.position);
        break;
      case 'typing_indicator':
        updateTypingStatus(data.userId, data.isTyping);
        break;
      case 'chat_message':
        queryClient.invalidateQueries({ queryKey: ['/api/collaboration/chat', sessionId] });
        scrollChatToBottom();
        break;
      case 'version_saved':
        queryClient.invalidateQueries({ queryKey: ['/api/collaboration/sessions', sessionId] });
        toast({
          title: "Version Saved",
          description: "Changes have been saved successfully",
        });
        break;
    }
  }, [sessionId, queryClient, toast]);

  const handleLiveEdit = (edit: LiveEdit) => {
    if (!editorRef.current || edit.userId === user?.id) return;

    const textarea = editorRef.current;
    const currentValue = textarea.value;
    
    let newValue = currentValue;
    
    switch (edit.operation) {
      case 'insert':
        newValue = currentValue.slice(0, edit.position) + 
                   edit.content + 
                   currentValue.slice(edit.position);
        break;
      case 'delete':
        newValue = currentValue.slice(0, edit.position) + 
                   currentValue.slice(edit.position + (edit.length || 0));
        break;
      case 'replace':
        newValue = currentValue.slice(0, edit.position) + 
                   edit.content + 
                   currentValue.slice(edit.position + (edit.length || 0));
        break;
    }

    textarea.value = newValue;
    // Trigger change event to update any controlled components
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const updateParticipantCursor = (userId: string, position: number) => {
    // Update cursor position visualization
    console.log(`User ${userId} cursor at position ${position}`);
  };

  const updateTypingStatus = (userId: string, typing: boolean) => {
    // Update typing indicator for participant
    console.log(`User ${userId} is ${typing ? 'typing' : 'stopped typing'}`);
  };

  const scrollChatToBottom = () => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  };

  // Content editing with live sync
  const handleContentChange = useCallback((content: string) => {
    if (!wsConnection || !user) return;

    const now = Date.now();
    const timeSinceLastEdit = now - lastEditRef.current;
    
    if (timeSinceLastEdit < 100) return; // Throttle updates
    
    lastEditRef.current = now;

    const edit: LiveEdit = {
      id: `${user.id}-${now}`,
      userId: user.id,
      timestamp: new Date().toISOString(),
      operation: 'replace',
      position: 0,
      content,
    };

    wsConnection.send(JSON.stringify({
      type: 'live_edit',
      sessionId,
      edit
    }));

    // Update typing indicator
    if (!isTyping) {
      setIsTyping(true);
      wsConnection.send(JSON.stringify({
        type: 'typing_indicator',
        sessionId,
        userId: user.id,
        isTyping: true
      }));
    }

    // Clear typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new typing timeout
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (wsConnection.readyState === WebSocket.OPEN) {
        wsConnection.send(JSON.stringify({
          type: 'typing_indicator',
          sessionId,
          userId: user.id,
          isTyping: false
        }));
      }
    }, 1000);
  }, [wsConnection, sessionId, user, isTyping]);

  // Save version mutation
  const saveVersionMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest('POST', `/api/collaboration/sessions/${sessionId}/save-version`, {
        content,
        authorId: user?.id
      });
    },
    onSuccess: () => {
      toast({
        title: "Version Saved",
        description: "Your changes have been saved successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Save Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Send chat message mutation
  const sendChatMutation = useMutation({
    mutationFn: async (message: string) => {
      return apiRequest('POST', `/api/collaboration/sessions/${sessionId}/chat`, {
        message,
        userId: user?.id
      });
    },
    onSuccess: () => {
      setChatMessage('');
      scrollChatToBottom();
    },
    onError: (error: Error) => {
      toast({
        title: "Message Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleSaveVersion = () => {
    if (editorRef.current) {
      saveVersionMutation.mutate(editorRef.current.value);
    }
  };

  const handleSendMessage = () => {
    if (chatMessage.trim()) {
      sendChatMutation.mutate(chatMessage.trim());
    }
  };

  const getParticipantInitials = (firstName: string, lastName: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  const getConnectionStatus = () => {
    if (isConnected) {
      return { icon: Wifi, text: "Connected", color: "text-green-600" };
    } else {
      return { icon: WifiOff, text: "Disconnected", color: "text-red-600" };
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!session) {
    // Show session picker/creation UI when no session is found or no sessionId provided
    return (
      <div className="container mx-auto py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Real-Time Collaboration</h1>
          <p className="text-muted-foreground">
            Collaborate with other writers in real-time. Create or join a session to get started.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create New Session */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Edit3 className="h-5 w-5 text-blue-500" />
                Start New Session
              </CardTitle>
              <CardDescription>
                Create a new collaboration session and invite others to write together
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Perfect for starting a new writing project with collaborators. You'll have full control over who can join and edit.
              </p>
              <Button 
                className="w-full"
                onClick={() => window.location.href = '/collaboration-hub'}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Create Session
              </Button>
            </CardContent>
          </Card>

          {/* Join Existing Session */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-green-500" />
                Join Existing Session
              </CardTitle>
              <CardDescription>
                Browse active sessions or enter a session code to join
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Join an ongoing collaboration session created by another writer. Contribute your ideas and work together.
              </p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.location.href = '/collaboration-hub'}
              >
                <Eye className="h-4 w-4 mr-2" />
                Browse Sessions
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Sessions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Your Recent Sessions
            </CardTitle>
            <CardDescription>
              Sessions you've participated in recently
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No recent sessions found</p>
              <p className="text-sm mt-2">Create or join a session to get started collaborating</p>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>How Real-Time Collaboration Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center mx-auto mb-3">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="font-semibold mb-1">1. Create or Join</h4>
                <p className="text-sm text-muted-foreground">
                  Start a new session or join an existing one using a session code
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mx-auto mb-3">
                  <Edit3 className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="font-semibold mb-1">2. Write Together</h4>
                <p className="text-sm text-muted-foreground">
                  See changes in real-time as multiple authors collaborate
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center mx-auto mb-3">
                  <MessageSquare className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="font-semibold mb-1">3. Communicate</h4>
                <p className="text-sm text-muted-foreground">
                  Chat with collaborators and discuss ideas without leaving the editor
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ConnectionIcon = getConnectionStatus().icon;

  return (
    <div className="container mx-auto py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{session?.sessionName || 'Loading...'}</h1>
          <p className="text-muted-foreground">{session?.description || ''}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 ${getConnectionStatus().color}`}>
            <ConnectionIcon className="h-4 w-4" />
            <span className="text-sm font-medium">{getConnectionStatus().text}</span>
          </div>
          <Badge variant={session?.status === 'active' ? 'default' : 'secondary'}>
            {session?.status || 'unknown'}
          </Badge>
          <Button onClick={handleSaveVersion} disabled={saveVersionMutation.isPending}>
            <Save className="h-4 w-4 mr-2" />
            Save Version
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Edit3 className="h-5 w-5" />
                  Chapter Editor
                </CardTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  {session?.wordCount || 0} words
                </div>
              </div>
              <CardDescription>
                Collaborate in real-time with other authors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                ref={editorRef}
                placeholder="Start writing your chapter..."
                className="min-h-96 resize-none"
                defaultValue={session?.chapterContent || ''}
                onChange={(e) => handleContentChange(e.target.value)}
              />
              
              {/* Typing indicators */}
              {session?.participants?.filter((p: SessionParticipant) => p.status === 'writing' && p.userId !== user?.id).length > 0 && (
                <div className="mt-2 text-sm text-muted-foreground">
                  {session.participants
                    .filter((p: SessionParticipant) => p.status === 'writing' && p.userId !== user?.id)
                    .map((p: SessionParticipant) => `${p.firstName} is typing...`)
                    .join(', ')}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Version History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Version History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-48">
                <div className="space-y-3">
                  {session?.versionHistory?.map((version: VersionHistory) => (
                    <div key={version.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{version.authorName}</p>
                        <p className="text-sm text-muted-foreground">
                          {version.changeType} • {new Date(version.timestamp).toLocaleString()}
                        </p>
                        <p className="text-sm">
                          Word count: {version.wordCountDelta > 0 ? '+' : ''}{version.wordCountDelta}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedVersion(version.id)}
                      >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Restore
                      </Button>
                    </div>
                  )) || (
                    <p className="text-center text-muted-foreground py-4">
                      No version history available
                    </p>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Participants */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Participants ({session?.currentParticipants || 0}/{session?.maxParticipants || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {session?.participants?.map((participant: SessionParticipant) => (
                  <div key={participant.id} className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={participant.profileImageUrl} />
                      <AvatarFallback style={{ backgroundColor: participant.color }}>
                        {getParticipantInitials(participant.firstName, participant.lastName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {participant.firstName} {participant.lastName}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {participant.role}
                        </Badge>
                        {participant.isActive && (
                          <div className="flex items-center gap-1 text-xs text-green-600">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                            {participant.status}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )) || (
                  <p className="text-center text-muted-foreground py-4">
                    No participants yet
                  </p>
                )}
              </div>
              
              <Separator className="my-4" />
              
              <Button variant="outline" className="w-full">
                <UserPlus className="h-4 w-4 mr-2" />
                Invite Collaborators
              </Button>
            </CardContent>
          </Card>

          {/* Live Chat */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Live Chat
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-64 p-4" ref={chatScrollRef}>
                <div className="space-y-3">
                  {chatMessages && chatMessages.length > 0 ? chatMessages.map((message: ChatMessage) => (
                    <div key={message.id} className="flex gap-2">
                      <div className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">
                          <span className="font-medium">{message.userName}:</span> {message.message}
                        </p>
                      </div>
                    </div>
                  )) : (
                    <p className="text-center text-muted-foreground py-4">
                      No messages yet
                    </p>
                  )}
                </div>
              </ScrollArea>
              
              <Separator />
              
              <div className="p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <Button 
                    size="sm" 
                    onClick={handleSendMessage}
                    disabled={!chatMessage.trim() || sendChatMutation.isPending}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Session Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Session Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Started</Label>
                <p className="text-sm text-muted-foreground">
                  {session?.startTime ? new Date(session.startTime).toLocaleString() : 'Unknown'}
                </p>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Duration</Label>
                <p className="text-sm text-muted-foreground">
                  {session?.startTime ? Math.round((Date.now() - new Date(session.startTime).getTime()) / (1000 * 60)) : 0} minutes
                </p>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Word Count Progress</Label>
                <Progress value={((session?.wordCount || 0) / 2000) * 100} className="mt-1" />
                <p className="text-xs text-muted-foreground mt-1">
                  {session?.wordCount || 0} / 2000 words (target)
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}