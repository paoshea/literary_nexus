import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  MessageCircle, 
  BookOpen, 
  Clock, 
  Send, 
  Play, 
  Pause,
  Volume2,
  Eye,
  Edit3,
  Video,
  Radio
} from "lucide-react";

interface DemoMessage {
  id: string;
  type: 'question' | 'answer' | 'comment' | 'notification';
  author: string;
  content: string;
  timestamp: Date;
  isAnswered?: boolean;
}

export default function CollaborationDemo() {
  const [isLiveSessionActive, setIsLiveSessionActive] = useState(false);
  const [participants, setParticipants] = useState(3);
  const [messages, setMessages] = useState<DemoMessage[]>([
    {
      id: '1',
      type: 'question',
      author: 'Sarah Chen',
      content: 'Could you elaborate on the protagonist\'s motivation in chapter 3? I\'m finding it hard to connect with their decision.',
      timestamp: new Date(Date.now() - 300000),
    },
    {
      id: '2',
      type: 'answer',
      author: 'Author',
      content: 'Great question! The protagonist\'s choice reflects their internal conflict between duty and personal desire. This sets up the central tension that drives the rest of the story.',
      timestamp: new Date(Date.now() - 240000),
    },
    {
      id: '3',
      type: 'question',
      author: 'Mike Rodriguez',
      content: 'Will there be a sequel? The ending left me wanting more!',
      timestamp: new Date(Date.now() - 120000),
    }
  ]);
  const [newMessage, setNewMessage] = useState("");
  const [readingProgress, setReadingProgress] = useState(67);
  const [isTyping, setIsTyping] = useState(false);
  const { toast } = useToast();

  // Simulate real-time updates
  useEffect(() => {
    if (!isLiveSessionActive) return;

    const interval = setInterval(() => {
      // Simulate participant changes
      if (Math.random() > 0.8) {
        setParticipants(prev => Math.max(1, prev + (Math.random() > 0.5 ? 1 : -1)));
      }

      // Simulate new messages occasionally
      if (Math.random() > 0.95) {
        const sampleQuestions = [
          "What inspired this particular story?",
          "How long did it take you to write this book?",
          "Are any characters based on real people?",
          "What's your writing process like?",
          "Will you be writing in this genre again?"
        ];
        
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          type: 'question',
          author: 'Reader',
          content: sampleQuestions[Math.floor(Math.random() * sampleQuestions.length)],
          timestamp: new Date(),
        }]);
      }

      // Simulate reading progress updates
      if (Math.random() > 0.9) {
        setReadingProgress(prev => Math.min(100, prev + Math.floor(Math.random() * 3)));
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isLiveSessionActive]);

  const handleStartSession = () => {
    setIsLiveSessionActive(true);
    toast({
      title: "Live Session Started",
      description: "You're now live with your readers!",
    });
  };

  const handleStopSession = () => {
    setIsLiveSessionActive(false);
    toast({
      title: "Session Ended",
      description: "Thanks for connecting with your readers!",
    });
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      type: 'answer',
      author: 'Author',
      content: newMessage,
      timestamp: new Date(),
    }]);
    
    setNewMessage("");
    toast({
      title: "Response Sent",
      description: "Your message has been shared with readers",
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Real-Time Collaboration Demo</h1>
        <p className="text-muted-foreground">
          Experience how authors and readers connect in live interactive sessions
        </p>
      </div>

      {/* Session Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Radio className="h-5 w-5" />
            Live Session Control
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Badge variant={isLiveSessionActive ? "default" : "secondary"}>
                {isLiveSessionActive ? "Live" : "Offline"}
              </Badge>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                {participants} active participants
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Eye className="h-4 w-4" />
                Reading Progress: {readingProgress}%
              </div>
            </div>
            <div className="flex gap-2">
              {!isLiveSessionActive ? (
                <Button onClick={handleStartSession} className="gap-2">
                  <Play className="h-4 w-4" />
                  Start Live Session
                </Button>
              ) : (
                <Button onClick={handleStopSession} variant="destructive" className="gap-2">
                  <Pause className="h-4 w-4" />
                  End Session
                </Button>
              )}
            </div>
          </div>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-blue-500" />
              <div>
                <p className="font-medium">Live Q&A</p>
                <p className="text-sm text-muted-foreground">Real-time questions & answers</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Edit3 className="h-5 w-5 text-green-500" />
              <div>
                <p className="font-medium">Collaborative Editing</p>
                <p className="text-sm text-muted-foreground">Live document collaboration</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Volume2 className="h-5 w-5 text-purple-500" />
              <div>
                <p className="font-medium">Audio/Video</p>
                <p className="text-sm text-muted-foreground">Voice & video discussions</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Chat */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Live Q&A Session
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <ScrollArea className="flex-1 mb-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div key={message.id} className="space-y-2">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          message.type === 'answer' 
                            ? 'bg-blue-100 text-blue-700' 
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {message.author.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{message.author}</span>
                            <Badge variant={message.type === 'answer' ? 'default' : 'secondary'}>
                              {message.type === 'answer' ? 'Author' : 'Reader'}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatTime(message.timestamp)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm">{message.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </div>
                      Someone is typing...
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Message input */}
              <div className="space-y-2">
                <Textarea
                  placeholder="Respond to readers or share insights..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  disabled={!isLiveSessionActive}
                  rows={3}
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || !isLiveSessionActive}
                  className="w-full gap-2"
                >
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Session Info */}
        <div className="space-y-6">
          {/* Participants */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Active Participants
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-medium">
                    A
                  </div>
                  <div>
                    <p className="font-medium">Author (You)</p>
                    <p className="text-xs text-muted-foreground">Host</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-sm font-medium">
                    S
                  </div>
                  <div>
                    <p className="font-medium">Sarah Chen</p>
                    <p className="text-xs text-muted-foreground">Reader</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-sm font-medium">
                    M
                  </div>
                  <div>
                    <p className="font-medium">Mike Rodriguez</p>
                    <p className="text-xs text-muted-foreground">Reader</p>
                  </div>
                </div>
                {participants > 3 && (
                  <div className="text-center text-sm text-muted-foreground">
                    +{participants - 3} more participants
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Reading Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Live Reading Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Average Progress</span>
                  <span>{readingProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${readingProgress}%` }}
                  />
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Active Readers</span>
                  <span className="font-medium">{participants}</span>
                </div>
                <div className="flex justify-between">
                  <span>Questions Asked</span>
                  <span className="font-medium">{messages.filter(m => m.type === 'question').length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Responses Given</span>
                  <span className="font-medium">{messages.filter(m => m.type === 'answer').length}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Session Features */}
          <Card>
            <CardHeader>
              <CardTitle>Available Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Live Q&A</span>
                <Badge variant="default">Active</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Screen Sharing</span>
                <Badge variant="secondary">Available</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Voice Chat</span>
                <Badge variant="secondary">Available</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Collaborative Notes</span>
                <Badge variant="secondary">Available</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Feature Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Real-Time Collaboration Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center space-y-2">
              <MessageCircle className="h-8 w-8 mx-auto text-blue-500" />
              <h3 className="font-medium">Live Q&A Sessions</h3>
              <p className="text-sm text-muted-foreground">
                Real-time questions and answers between authors and readers
              </p>
            </div>
            <div className="text-center space-y-2">
              <Edit3 className="h-8 w-8 mx-auto text-green-500" />
              <h3 className="font-medium">Collaborative Writing</h3>
              <p className="text-sm text-muted-foreground">
                Co-author documents with live editing and version control
              </p>
            </div>
            <div className="text-center space-y-2">
              <Eye className="h-8 w-8 mx-auto text-purple-500" />
              <h3 className="font-medium">Reading Progress</h3>
              <p className="text-sm text-muted-foreground">
                Track reader engagement and progress in real-time
              </p>
            </div>
            <div className="text-center space-y-2">
              <Video className="h-8 w-8 mx-auto text-orange-500" />
              <h3 className="font-medium">Live Sessions</h3>
              <p className="text-sm text-muted-foreground">
                Host live reading sessions with audio and video support
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}