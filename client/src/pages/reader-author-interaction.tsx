import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  MessageCircle, 
  Send, 
  Users, 
  Clock, 
  BookOpen, 
  Star,
  Heart,
  Share2,
  Calendar,
  Video,
  Mic,
  MicOff,
  VideoOff,
  Settings,
  Filter,
  Pin,
  Flag,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal
} from 'lucide-react';

interface QASession {
  id: string;
  title: string;
  description: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  bookId: number;
  bookTitle: string;
  chapterId?: number;
  chapterTitle?: string;
  scheduledTime: string;
  duration: number; // minutes
  status: 'scheduled' | 'live' | 'ended';
  participantCount: number;
  maxParticipants?: number;
  tags: string[];
  isPublic: boolean;
  recordingEnabled: boolean;
  moderationEnabled: boolean;
  createdAt: string;
}

interface LiveQuestion {
  id: string;
  sessionId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  question: string;
  chapter?: string;
  pageReference?: string;
  timestamp: string;
  status: 'pending' | 'answered' | 'featured' | 'dismissed';
  upvotes: number;
  hasUpvoted: boolean;
  authorResponse?: {
    text: string;
    timestamp: string;
    isAudio?: boolean;
    audioUrl?: string;
  };
  isAnonymous: boolean;
  category: 'plot' | 'character' | 'writing_process' | 'inspiration' | 'general';
}

interface ReadingDiscussion {
  id: string;
  bookId: number;
  chapterId?: number;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  type: 'comment' | 'theory' | 'favorite_moment' | 'question' | 'analysis';
  spoilerLevel: 'none' | 'minor' | 'major';
  pageReference?: string;
  timestamp: string;
  likes: number;
  hasLiked: boolean;
  replies: ReplyComment[];
  isPinned: boolean;
  tags: string[];
}

interface ReplyComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: string;
  likes: number;
  hasLiked: boolean;
  isAuthor: boolean;
}

interface AuthorEngagement {
  authorId: string;
  authorName: string;
  averageResponseTime: number; // minutes
  totalSessions: number;
  totalQuestions: number;
  responseRate: number; // percentage
  rating: number;
  readerSatisfaction: number;
  upcomingSessions: number;
  lastActiveSession: string;
  specializations: string[];
  responseStyle: 'detailed' | 'concise' | 'interactive';
}

export default function ReaderAuthorInteractionPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('live-sessions');
  const [selectedSession, setSelectedSession] = useState<QASession | null>(null);
  const [newQuestion, setNewQuestion] = useState('');
  const [questionCategory, setQuestionCategory] = useState<string>('general');
  const [newDiscussion, setNewDiscussion] = useState('');
  const [discussionType, setDiscussionType] = useState<string>('comment');
  const [spoilerLevel, setSpoilerLevel] = useState<string>('none');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('timestamp');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch live Q&A sessions
  const { data: qaSessions, isLoading: sessionsLoading } = useQuery<QASession[]>({
    queryKey: ['/api/reader-author/qa-sessions'],
  });

  // Fetch live questions for selected session
  const { data: questions } = useQuery<LiveQuestion[]>({
    queryKey: ['/api/reader-author/questions', selectedSession?.id],
    enabled: !!selectedSession,
  });

  // Fetch reading discussions
  const { data: discussions } = useQuery<ReadingDiscussion[]>({
    queryKey: ['/api/reader-author/discussions'],
  });

  // Fetch author engagement stats
  const { data: authorStats } = useQuery<AuthorEngagement[]>({
    queryKey: ['/api/reader-author/author-stats'],
  });

  // Submit question mutation
  const submitQuestionMutation = useMutation({
    mutationFn: async (questionData: any) => {
      return apiRequest('POST', '/api/reader-author/questions', questionData);
    },
    onSuccess: () => {
      setNewQuestion('');
      toast({
        title: "Question Submitted",
        description: "Your question has been submitted to the author",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reader-author/questions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Join session mutation
  const joinSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      return apiRequest('POST', `/api/reader-author/sessions/${sessionId}/join`);
    },
    onSuccess: () => {
      toast({
        title: "Session Joined",
        description: "You've successfully joined the live Q&A session",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reader-author/qa-sessions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Join Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Post discussion mutation
  const postDiscussionMutation = useMutation({
    mutationFn: async (discussionData: any) => {
      return apiRequest('POST', '/api/reader-author/discussions', discussionData);
    },
    onSuccess: () => {
      setNewDiscussion('');
      toast({
        title: "Discussion Posted",
        description: "Your discussion post has been shared with the community",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reader-author/discussions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Post Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Upvote question mutation
  const upvoteQuestionMutation = useMutation({
    mutationFn: async (questionId: string) => {
      return apiRequest('POST', `/api/reader-author/questions/${questionId}/upvote`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reader-author/questions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Vote Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Like discussion mutation
  const likeDiscussionMutation = useMutation({
    mutationFn: async (discussionId: string) => {
      return apiRequest('POST', `/api/reader-author/discussions/${discussionId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reader-author/discussions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Like Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleSubmitQuestion = () => {
    if (!newQuestion.trim() || !selectedSession) {
      toast({
        title: "Missing Information",
        description: "Please enter a question and select a session",
        variant: "destructive",
      });
      return;
    }

    submitQuestionMutation.mutate({
      sessionId: selectedSession.id,
      question: newQuestion,
      category: questionCategory,
      isAnonymous
    });
  };

  const handleJoinSession = (session: QASession) => {
    setSelectedSession(session);
    joinSessionMutation.mutate(session.id);
  };

  const handlePostDiscussion = () => {
    if (!newDiscussion.trim()) {
      toast({
        title: "Empty Discussion",
        description: "Please enter some content for your discussion",
        variant: "destructive",
      });
      return;
    }

    postDiscussionMutation.mutate({
      content: newDiscussion,
      type: discussionType,
      spoilerLevel,
      bookId: 1 // This would be dynamic based on current book
    });
  };

  const handleUpvoteQuestion = (questionId: string) => {
    upvoteQuestionMutation.mutate(questionId);
  };

  const handleLikeDiscussion = (discussionId: string) => {
    likeDiscussionMutation.mutate(discussionId);
  };

  const getSessionStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
        return <Badge className="bg-red-100 text-red-800 animate-pulse">🔴 Live</Badge>;
      case 'scheduled':
        return <Badge className="bg-blue-100 text-blue-800">📅 Scheduled</Badge>;
      case 'ended':
        return <Badge className="bg-gray-100 text-gray-800">⏹️ Ended</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getQuestionStatusBadge = (status: string) => {
    switch (status) {
      case 'answered':
        return <Badge className="bg-green-100 text-green-800">✓ Answered</Badge>;
      case 'featured':
        return <Badge className="bg-purple-100 text-purple-800">⭐ Featured</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">⏳ Pending</Badge>;
      case 'dismissed':
        return <Badge className="bg-gray-100 text-gray-800">❌ Dismissed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'plot':
        return <BookOpen className="h-4 w-4" />;
      case 'character':
        return <Users className="h-4 w-4" />;
      case 'writing_process':
        return <Edit className="h-4 w-4" />;
      case 'inspiration':
        return <Star className="h-4 w-4" />;
      default:
        return <MessageCircle className="h-4 w-4" />;
    }
  };

  const filteredQuestions = questions?.filter(question => {
    if (filterStatus === 'all') return true;
    return question.status === filterStatus;
  });

  const sortedQuestions = filteredQuestions?.sort((a, b) => {
    switch (sortBy) {
      case 'upvotes':
        return b.upvotes - a.upvotes;
      case 'timestamp':
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      default:
        return 0;
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [questions]);

  return (
    <div className="container mx-auto py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reader-Author Interaction</h1>
          <p className="text-muted-foreground">
            Live Q&A sessions, discussions, and direct engagement with authors
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Session
          </Button>
          <Button>
            <Video className="h-4 w-4 mr-2" />
            Join Live Session
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="live-sessions" className="flex items-center gap-2">
            <Video className="h-4 w-4" />
            Live Sessions
          </TabsTrigger>
          <TabsTrigger value="qa-board" className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            Q&A Board
          </TabsTrigger>
          <TabsTrigger value="discussions" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Discussions
          </TabsTrigger>
          <TabsTrigger value="authors" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Authors
          </TabsTrigger>
        </TabsList>

        {/* Live Sessions Tab */}
        <TabsContent value="live-sessions" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sessions List */}
            <div className="lg:col-span-1 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Active Sessions</h3>
                <Badge variant="outline">{qaSessions?.length || 0} sessions</Badge>
              </div>
              
              <div className="space-y-3">
                {qaSessions?.map((session) => (
                  <Card 
                    key={session.id} 
                    className={`cursor-pointer transition-colors ${
                      selectedSession?.id === session.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedSession(session)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">{session.title}</CardTitle>
                        {getSessionStatusBadge(session.status)}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={session.authorAvatar} />
                          <AvatarFallback>{session.authorName[0]}</AvatarFallback>
                        </Avatar>
                        <span>{session.authorName}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span>{session.participantCount} participants</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{session.duration}m</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )) || (
                  <Card className="text-center py-8">
                    <CardContent>
                      <Video className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No active sessions</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Session Detail */}
            <div className="lg:col-span-2">
              {selectedSession ? (
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{selectedSession.title}</CardTitle>
                        <CardDescription className="mt-2">
                          {selectedSession.description}
                        </CardDescription>
                      </div>
                      {getSessionStatusBadge(selectedSession.status)}
                    </div>
                    
                    <div className="flex items-center gap-4 pt-4">
                      <div className="flex items-center gap-2">
                        <Avatar>
                          <AvatarImage src={selectedSession.authorAvatar} />
                          <AvatarFallback>{selectedSession.authorName[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{selectedSession.authorName}</p>
                          <p className="text-xs text-muted-foreground">Author of {selectedSession.bookTitle}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 ml-auto">
                        <Button size="sm" variant="outline">
                          <Mic className="h-4 w-4 mr-2" />
                          Mute
                        </Button>
                        <Button size="sm" variant="outline">
                          <Video className="h-4 w-4 mr-2" />
                          Camera
                        </Button>
                        <Button size="sm" onClick={() => handleJoinSession(selectedSession)}>
                          Join Session
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-center p-8 bg-muted rounded-lg">
                        <Video className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                        <p className="text-lg font-medium">Live Video Stream</p>
                        <p className="text-sm text-muted-foreground">
                          {selectedSession.status === 'live' 
                            ? 'Session is currently live' 
                            : 'Session will start soon'
                          }
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {selectedSession.participantCount} viewers
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {selectedSession.duration} minutes
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost">
                            <Heart className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="text-center py-12">
                  <CardContent>
                    <Video className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Select a Session</h3>
                    <p className="text-muted-foreground">
                      Choose a live session from the left to join and participate
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Q&A Board Tab */}
        <TabsContent value="qa-board" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Question Submission */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Ask a Question</CardTitle>
                  <CardDescription>
                    Submit your question for the live Q&A session
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Category</label>
                    <Select value={questionCategory} onValueChange={setQuestionCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="plot">Plot</SelectItem>
                        <SelectItem value="character">Character Development</SelectItem>
                        <SelectItem value="writing_process">Writing Process</SelectItem>
                        <SelectItem value="inspiration">Inspiration</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Textarea
                    placeholder="Type your question here..."
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    rows={4}
                  />
                  
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="rounded"
                      />
                      Ask anonymously
                    </label>
                    <Button 
                      onClick={handleSubmitQuestion}
                      disabled={!newQuestion.trim() || submitQuestionMutation.isPending}
                    >
                      <Send className="h-4 w-4 mr-2" />
                      {submitQuestionMutation.isPending ? 'Sending...' : 'Submit'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Questions List */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Live Questions</CardTitle>
                    <div className="flex gap-2">
                      <Select value={filterStatus} onValueChange={setFilterStatus}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="answered">Answered</SelectItem>
                          <SelectItem value="featured">Featured</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="timestamp">Recent</SelectItem>
                          <SelectItem value="upvotes">Most Voted</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-4">
                      {sortedQuestions?.map((question) => (
                        <div key={question.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={question.userAvatar} />
                                <AvatarFallback>
                                  {question.isAnonymous ? '?' : question.userName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-sm">
                                  {question.isAnonymous ? 'Anonymous' : question.userName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(question.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {getCategoryIcon(question.category)}
                              {getQuestionStatusBadge(question.status)}
                            </div>
                          </div>
                          
                          <p className="text-sm mb-3">{question.question}</p>
                          
                          {question.authorResponse && (
                            <div className="bg-muted p-3 rounded-lg mb-3">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline">Author Response</Badge>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(question.authorResponse.timestamp).toLocaleTimeString()}
                                </span>
                              </div>
                              <p className="text-sm">{question.authorResponse.text}</p>
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleUpvoteQuestion(question.id)}
                              className={question.hasUpvoted ? 'text-blue-600' : ''}
                            >
                              <ThumbsUp className="h-4 w-4 mr-1" />
                              {question.upvotes}
                            </Button>
                            
                            <div className="flex gap-1">
                              <Button size="sm" variant="ghost">
                                <Pin className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="ghost">
                                <Flag className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="ghost">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )) || (
                        <div className="text-center py-8">
                          <MessageCircle className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                          <p className="text-sm text-muted-foreground">No questions yet</p>
                        </div>
                      )}
                    </div>
                    <div ref={messagesEndRef} />
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Discussions Tab */}
        <TabsContent value="discussions" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* New Discussion Form */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Start Discussion</CardTitle>
                  <CardDescription>
                    Share your thoughts about the book with other readers
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Type</label>
                      <Select value={discussionType} onValueChange={setDiscussionType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="comment">Comment</SelectItem>
                          <SelectItem value="theory">Theory</SelectItem>
                          <SelectItem value="favorite_moment">Favorite Moment</SelectItem>
                          <SelectItem value="question">Question</SelectItem>
                          <SelectItem value="analysis">Analysis</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Spoilers</label>
                      <Select value={spoilerLevel} onValueChange={setSpoilerLevel}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No Spoilers</SelectItem>
                          <SelectItem value="minor">Minor Spoilers</SelectItem>
                          <SelectItem value="major">Major Spoilers</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={newDiscussion}
                    onChange={(e) => setNewDiscussion(e.target.value)}
                    rows={6}
                  />
                  
                  <Button 
                    onClick={handlePostDiscussion}
                    disabled={!newDiscussion.trim() || postDiscussionMutation.isPending}
                    className="w-full"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {postDiscussionMutation.isPending ? 'Posting...' : 'Post Discussion'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Discussions Feed */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Reading Discussions</CardTitle>
                  <CardDescription>
                    Community conversations about books and chapters
                  </CardDescription>
                </CardHeader>
                
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-6">
                      {discussions?.map((discussion) => (
                        <div key={discussion.id} className="border-b pb-6 last:border-b-0">
                          <div className="flex items-start gap-3">
                            <Avatar>
                              <AvatarImage src={discussion.userAvatar} />
                              <AvatarFallback>{discussion.userName[0]}</AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <p className="font-medium">{discussion.userName}</p>
                                <Badge variant="outline" className="text-xs">
                                  {discussion.type.replace('_', ' ')}
                                </Badge>
                                {discussion.spoilerLevel !== 'none' && (
                                  <Badge variant="destructive" className="text-xs">
                                    ⚠️ {discussion.spoilerLevel} spoilers
                                  </Badge>
                                )}
                                {discussion.isPinned && (
                                  <Pin className="h-3 w-3 text-yellow-500" />
                                )}
                              </div>
                              
                              <p className="text-sm mb-3">{discussion.content}</p>
                              
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-4">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleLikeDiscussion(discussion.id)}
                                    className={`p-0 h-auto ${discussion.hasLiked ? 'text-red-500' : ''}`}
                                  >
                                    <Heart className="h-4 w-4 mr-1" />
                                    {discussion.likes}
                                  </Button>
                                  <span>{discussion.replies.length} replies</span>
                                  <span>{new Date(discussion.timestamp).toLocaleDateString()}</span>
                                </div>
                                
                                <Button size="sm" variant="ghost" className="p-0 h-auto">
                                  Reply
                                </Button>
                              </div>
                              
                              {discussion.replies.length > 0 && (
                                <div className="mt-4 space-y-3">
                                  {discussion.replies.slice(0, 2).map((reply) => (
                                    <div key={reply.id} className="flex items-start gap-2 pl-4 border-l-2 border-muted">
                                      <Avatar className="h-6 w-6">
                                        <AvatarImage src={reply.userAvatar} />
                                        <AvatarFallback className="text-xs">{reply.userName[0]}</AvatarFallback>
                                      </Avatar>
                                      
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <p className="font-medium text-xs">{reply.userName}</p>
                                          {reply.isAuthor && (
                                            <Badge variant="outline" className="text-xs">Author</Badge>
                                          )}
                                        </div>
                                        <p className="text-xs mb-1">{reply.content}</p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className={`p-0 h-auto ${reply.hasLiked ? 'text-red-500' : ''}`}
                                          >
                                            <Heart className="h-3 w-3 mr-1" />
                                            {reply.likes}
                                          </Button>
                                          <span>{new Date(reply.timestamp).toLocaleDateString()}</span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                  
                                  {discussion.replies.length > 2 && (
                                    <Button size="sm" variant="ghost" className="text-xs pl-4">
                                      View {discussion.replies.length - 2} more replies
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )) || (
                        <div className="text-center py-8">
                          <Users className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                          <p className="text-sm text-muted-foreground">No discussions yet</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Authors Tab */}
        <TabsContent value="authors" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {authorStats?.map((author) => (
              <Card key={author.authorId}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>{author.authorName[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{author.authorName}</CardTitle>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">{author.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Sessions</p>
                      <p className="font-medium">{author.totalSessions}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Questions</p>
                      <p className="font-medium">{author.totalQuestions}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Response Rate</p>
                      <p className="font-medium">{author.responseRate}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avg Response</p>
                      <p className="font-medium">{author.averageResponseTime}m</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Specializations</p>
                    <div className="flex flex-wrap gap-1">
                      {author.specializations.map((spec, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <Button className="w-full" size="sm">
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Session
                  </Button>
                </CardContent>
              </Card>
            )) || (
              <div className="col-span-full">
                <Card className="text-center py-12">
                  <CardContent>
                    <Star className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Authors Available</h3>
                    <p className="text-muted-foreground">
                      Check back later for author engagement opportunities
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}