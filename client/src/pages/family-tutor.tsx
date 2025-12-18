import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation, useSearch } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { 
  GraduationCap, BookOpen, MessageSquare, Send, Loader2, 
  ArrowLeft, Sparkles, Brain, Lightbulb, PenTool, 
  BookMarked, MessageCircle, CheckCircle
} from 'lucide-react';

interface TutorMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

interface TutorSession {
  id: number;
  familyId: number;
  userId: string;
  sessionType: string;
  bookId?: number;
  chapterId?: number;
  status: string;
  conversationHistory: TutorMessage[];
  learningObjectives: any[];
  progressNotes?: string;
  parentReviewed: boolean;
  parentNotes?: string;
  createdAt: string;
  completedAt?: string;
}

const SESSION_TYPE_INFO: Record<string, { name: string; icon: any; color: string; description: string }> = {
  reading_comprehension: {
    name: 'Reading Comprehension',
    icon: BookOpen,
    color: 'bg-blue-500',
    description: 'Help understanding and analyzing what you read'
  },
  vocabulary: {
    name: 'Vocabulary Builder',
    icon: Lightbulb,
    color: 'bg-amber-500',
    description: 'Learn new words and their meanings'
  },
  writing_help: {
    name: 'Writing Assistant',
    icon: PenTool,
    color: 'bg-green-500',
    description: 'Get help with your own writing'
  },
  book_discussion: {
    name: 'Book Discussion',
    icon: MessageCircle,
    color: 'bg-purple-500',
    description: 'Talk about your favorite books'
  },
  literary_analysis: {
    name: 'Literary Analysis',
    icon: BookMarked,
    color: 'bg-rose-500',
    description: 'Dive deeper into stories and their meanings'
  }
};

function SessionTypeSelector({ onSelect }: { onSelect: (type: string) => void }) {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
          <GraduationCap className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold mb-2">AI Educational Tutor</h1>
        <p className="text-muted-foreground">
          Choose a learning activity to get started with your personal AI tutor
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Object.entries(SESSION_TYPE_INFO).map(([key, info]) => {
          const Icon = info.icon;
          return (
            <Card 
              key={key} 
              className="cursor-pointer hover:border-primary transition-all hover:shadow-lg"
              onClick={() => onSelect(key)}
              data-testid={`button-select-${key}`}
            >
              <CardHeader>
                <div className={`w-12 h-12 ${info.color} rounded-lg flex items-center justify-center mb-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg">{info.name}</CardTitle>
                <CardDescription>{info.description}</CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function ChatInterface({ session, onEnd }: { session: TutorSession; onEnd: () => void }) {
  const [message, setMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const sessionInfo = SESSION_TYPE_INFO[session.sessionType] || SESSION_TYPE_INFO.reading_comprehension;
  const Icon = sessionInfo.icon;

  const sendMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const res = await apiRequest('POST', '/api/family/tutor/message', { sessionId: session.id, message: userMessage });
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/family/tutor/sessions'] });
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message || 'Failed to send message', variant: 'destructive' });
    }
  });

  const endMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/family/tutor/end', { sessionId: session.id });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Session Complete', description: 'Great job on your learning session!' });
      onEnd();
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message || 'Failed to end session', variant: 'destructive' });
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session.conversationHistory]);

  const handleSend = () => {
    if (!message.trim() || sendMutation.isPending) return;
    sendMutation.mutate(message);
    setMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)]" data-testid="tutor-chat-interface">
      <div className="flex items-center justify-between mb-4 pb-4 border-b">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${sessionInfo.color} rounded-lg flex items-center justify-center`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold">{sessionInfo.name}</h2>
            <p className="text-sm text-muted-foreground">Session in progress</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          onClick={() => endMutation.mutate()}
          disabled={endMutation.isPending}
          data-testid="button-end-session"
        >
          {endMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <CheckCircle className="w-4 h-4 mr-2" />
          )}
          End Session
        </Button>
      </div>

      <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
        <div className="space-y-4">
          {session.conversationHistory?.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <Avatar className="w-8 h-8 shrink-0">
                  {msg.role === 'assistant' ? (
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                      <Brain className="w-4 h-4" />
                    </AvatarFallback>
                  ) : (
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      U
                    </AvatarFallback>
                  )}
                </Avatar>
                <div
                  className={`rounded-2xl px-4 py-2 ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : ''}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {sendMutation.isPending && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[80%]">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                    <Brain className="w-4 h-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-2xl px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="flex gap-2 mt-4 pt-4 border-t">
        <Input
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={sendMutation.isPending}
          data-testid="input-tutor-message"
        />
        <Button 
          onClick={handleSend} 
          disabled={!message.trim() || sendMutation.isPending}
          data-testid="button-send-message"
        >
          {sendMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  );
}

export default function FamilyTutor() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialType = searchParams.get('type');
  const [selectedType, setSelectedType] = useState<string | null>(initialType);
  const [activeSession, setActiveSession] = useState<TutorSession | null>(null);
  const { toast } = useToast();

  const { data: familyData, isLoading: familyLoading } = useQuery<{ success: boolean; family: any; membership: any }>({
    queryKey: ['/api/family/my-family'],
    enabled: !!user,
  });

  const startMutation = useMutation({
    mutationFn: async (sessionType: string) => {
      const res = await apiRequest('POST', '/api/family/tutor/start', { sessionType });
      return res.json();
    },
    onSuccess: (data: any) => {
      if (data.session) {
        setActiveSession(data.session);
        toast({ title: 'Session Started', description: 'Your learning session has begun!' });
      }
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message || 'Failed to start session', variant: 'destructive' });
      setSelectedType(null);
    }
  });

  useEffect(() => {
    if (selectedType && !activeSession && !startMutation.isPending) {
      startMutation.mutate(selectedType);
    }
  }, [selectedType]);

  const refreshSession = useQuery<{ success: boolean; sessions: TutorSession[] }>({
    queryKey: ['/api/family/tutor/sessions'],
    enabled: !!activeSession,
    refetchInterval: activeSession ? 2000 : false,
  });

  useEffect(() => {
    if (refreshSession.data?.sessions && activeSession) {
      const updated = refreshSession.data.sessions.find(s => s.id === activeSession.id);
      if (updated) {
        setActiveSession(updated);
      }
    }
  }, [refreshSession.data]);

  if (authLoading || familyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !familyData?.family) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Family Plan Required</h3>
            <p className="text-muted-foreground mb-4">
              The AI Educational Tutor is available exclusively for Family Plan subscribers.
            </p>
            <Button onClick={() => navigate('/family')}>
              View Family Plan
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (startMutation.isPending) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Starting your learning session...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4" data-testid="page-family-tutor">
      <Button 
        variant="ghost" 
        className="mb-6"
        onClick={() => {
          if (activeSession) {
            setActiveSession(null);
            setSelectedType(null);
          } else {
            navigate('/family');
          }
        }}
        data-testid="button-back"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        {activeSession ? 'Choose Different Activity' : 'Back to Family Dashboard'}
      </Button>

      {activeSession ? (
        <ChatInterface 
          session={activeSession} 
          onEnd={() => {
            setActiveSession(null);
            setSelectedType(null);
            queryClient.invalidateQueries({ queryKey: ['/api/family/tutor/sessions'] });
          }}
        />
      ) : (
        <SessionTypeSelector onSelect={setSelectedType} />
      )}
    </div>
  );
}
