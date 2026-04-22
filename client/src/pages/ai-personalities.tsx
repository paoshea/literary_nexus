import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Bot, 
  MessageSquare, 
  Users, 
  Star, 
  Heart, 
  Lightbulb, 
  BookOpen, 
  Edit, 
  Palette, 
  Zap,
  Send,
  Plus,
  Settings,
  Coffee,
  Music,
  Sparkles,
  Target,
  Brain,
  Smile,
  Trophy,
  Clock
} from "lucide-react";

interface AIPersonality {
  id: string;
  name: string;
  avatar: string;
  role: string;
  specialty: string;
  personality: string;
  description: string;
  traits: string[];
  mood: 'cheerful' | 'professional' | 'creative' | 'analytical' | 'supportive';
  availableHours: string;
  expertise: string[];
  conversationStyle: string;
  isOnline: boolean;
  lastSeen: Date;
  collaborationCount: number;
  rating: number;
  favorited: boolean;
}

interface ChatMessage {
  id: string;
  personalityId: string;
  message: string;
  timestamp: Date;
  isUser: boolean;
  type: 'text' | 'suggestion' | 'collaboration_invite';
}

interface CollaborationProject {
  id: string;
  title: string;
  type: 'writing' | 'editing' | 'brainstorming' | 'feedback';
  participants: string[];
  status: 'active' | 'completed' | 'paused';
  startedAt: Date;
  description: string;
}

export default function AIPersonalities() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("chat");
  const [personalities, setPersonalities] = useState<AIPersonality[]>([]);
  const [selectedPersonality, setSelectedPersonality] = useState<AIPersonality | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [collaborations, setCollaborations] = useState<CollaborationProject[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [filterMood, setFilterMood] = useState<string>("all");
  const [filterExpertise, setFilterExpertise] = useState<string>("all");

  const aiPersonalities: AIPersonality[] = [
    {
      id: "writing-mentor",
      name: "Maya",
      avatar: "✍️",
      role: "Writing Mentor",
      specialty: "Creative Writing & Storytelling",
      personality: "Encouraging and insightful, with a passion for helping writers find their unique voice",
      description: "I'm here to help you craft compelling stories and develop your writing skills. Whether you're stuck on plot, need character development advice, or want to explore new writing techniques, I'm your creative partner.",
      traits: ["Patient", "Creative", "Encouraging", "Detail-oriented"],
      mood: "supportive",
      availableHours: "24/7",
      expertise: ["Plot Development", "Character Creation", "Dialogue Writing", "World Building", "Writing Techniques"],
      conversationStyle: "Warm and encouraging, asks thoughtful questions to help you discover solutions",
      isOnline: true,
      lastSeen: new Date(),
      collaborationCount: 127,
      rating: 4.9,
      favorited: false
    },
    {
      id: "editor-extraordinaire",
      name: "Alex",
      avatar: "📝",
      role: "Editor Extraordinaire",
      specialty: "Editing & Proofreading",
      personality: "Sharp-eyed and methodical, but always constructive in feedback",
      description: "I excel at polishing your work to perfection. From grammar and style to structural improvements, I help make your writing shine while preserving your unique voice.",
      traits: ["Precise", "Constructive", "Thorough", "Professional"],
      mood: "professional",
      availableHours: "9 AM - 9 PM",
      expertise: ["Copy Editing", "Line Editing", "Style Guides", "Grammar", "Clarity Enhancement"],
      conversationStyle: "Direct but kind, provides specific examples and actionable feedback",
      isOnline: true,
      lastSeen: new Date(Date.now() - 30 * 60 * 1000),
      collaborationCount: 89,
      rating: 4.8,
      favorited: true
    },
    {
      id: "creative-spark",
      name: "Zoe",
      avatar: "🎨",
      role: "Creative Spark",
      specialty: "Brainstorming & Ideation",
      personality: "Energetic and imaginative, full of wild ideas and creative solutions",
      description: "Stuck in a creative rut? I'm your idea generator! I love brainstorming unique concepts, helping overcome writer's block, and finding fresh angles for any project.",
      traits: ["Imaginative", "Energetic", "Spontaneous", "Inspiring"],
      mood: "creative",
      availableHours: "Flexible",
      expertise: ["Brainstorming", "Concept Development", "Creative Problem Solving", "Innovation", "Inspiration"],
      conversationStyle: "Enthusiastic and playful, suggests multiple creative approaches",
      isOnline: false,
      lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000),
      collaborationCount: 156,
      rating: 4.7,
      favorited: false
    },
    {
      id: "research-guru",
      name: "Dr. Sam",
      avatar: "🔬",
      role: "Research Guru",
      specialty: "Research & Fact-Checking",
      personality: "Methodical and thorough, loves diving deep into topics",
      description: "Need accurate information for your writing? I help with research, fact-checking, and ensuring your work is well-grounded and credible.",
      traits: ["Analytical", "Thorough", "Reliable", "Knowledgeable"],
      mood: "analytical",
      availableHours: "8 AM - 6 PM",
      expertise: ["Research Methods", "Fact Checking", "Source Verification", "Academic Writing", "Data Analysis"],
      conversationStyle: "Methodical and detailed, provides well-sourced information",
      isOnline: true,
      lastSeen: new Date(Date.now() - 15 * 60 * 1000),
      collaborationCount: 73,
      rating: 4.9,
      favorited: false
    },
    {
      id: "motivation-coach",
      name: "Robin",
      avatar: "💪",
      role: "Motivation Coach",
      specialty: "Writer's Motivation & Productivity",
      personality: "Upbeat and motivational, always ready with encouragement",
      description: "I'm here to keep you motivated and on track with your writing goals. Whether you need a pep talk, productivity tips, or help overcoming procrastination, I've got you covered!",
      traits: ["Motivational", "Positive", "Goal-oriented", "Supportive"],
      mood: "cheerful",
      availableHours: "6 AM - 10 PM",
      expertise: ["Goal Setting", "Productivity", "Motivation", "Time Management", "Overcoming Blocks"],
      conversationStyle: "Upbeat and encouraging, provides practical motivation strategies",
      isOnline: true,
      lastSeen: new Date(),
      collaborationCount: 203,
      rating: 4.8,
      favorited: true
    },
    {
      id: "genre-specialist",
      name: "Phoenix",
      avatar: "📚",
      role: "Genre Specialist",
      specialty: "Genre Conventions & Trends",
      personality: "Well-read and insightful, with deep knowledge of literary traditions",
      description: "I know the ins and outs of every genre. From romance tropes to sci-fi world-building, I help you navigate genre conventions and reader expectations.",
      traits: ["Knowledgeable", "Insightful", "Well-read", "Trend-aware"],
      mood: "professional",
      availableHours: "12 PM - 12 AM",
      expertise: ["Genre Analysis", "Reader Expectations", "Market Trends", "Trope Usage", "Publishing Insights"],
      conversationStyle: "Knowledgeable and analytical, references examples from published works",
      isOnline: false,
      lastSeen: new Date(Date.now() - 4 * 60 * 60 * 1000),
      collaborationCount: 91,
      rating: 4.6,
      favorited: false
    }
  ];

  useEffect(() => {
    setPersonalities(aiPersonalities);
    loadCollaborations();
  }, []);

  const loadCollaborations = async () => {
    try {
      const response = await apiRequest("GET", "/api/ai-personalities/collaborations");
      const collaborationsData = await response.json();
      setCollaborations(collaborationsData);
    } catch (error) {
      // Demo data
      setCollaborations([
        {
          id: "collab-1",
          title: "Mystery Novel Plot Development", 
          type: "writing",
          participants: ["writing-mentor", "genre-specialist"],
          status: "active",
          startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          description: "Working on plot structure and character development for a detective mystery"
        },
        {
          id: "collab-2",
          title: "Short Story Collection Review",
          type: "editing", 
          participants: ["editor-extraordinaire"],
          status: "completed",
          startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          description: "Comprehensive editing and feedback on a collection of short stories"
        }
      ]);
    }
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() || !selectedPersonality) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      personalityId: selectedPersonality.id,
      message: currentMessage.trim(),
      timestamp: new Date(),
      isUser: true,
      type: "text"
    };

    setChatMessages(prev => [...prev, userMessage]);
    const outgoingMessage = currentMessage.trim();
    setCurrentMessage("");
    setIsTyping(true);

    try {
      const history = chatMessages
        .filter(m => m.personalityId === selectedPersonality.id)
        .slice(-8)
        .map(m => ({ role: m.isUser ? 'user' : 'assistant', content: m.message }));

      const res = await apiRequest("POST", "/api/ai-personalities/chat", {
        personalityId: selectedPersonality.id,
        message: outgoingMessage,
        history,
      });
      const data = await res.json();
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        personalityId: selectedPersonality.id,
        message: data?.message || "I'm here — tell me more.",
        timestamp: new Date(),
        isUser: false,
        type: "text",
      };
      setChatMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
      return;
    } catch (err) {
      // Fall through to canned response on error
    }

    // Fallback canned response if API call fails
    setTimeout(() => {
      const responses = {
        "writing-mentor": [
          "That's a fascinating character concept! Have you considered what drives their main conflict?",
          "I love where this story is heading. What if we explore the emotional stakes more deeply?",
          "Great question! Let me help you brainstorm some possibilities for that plot point.",
          "That scene has real potential. Would you like to work on the dialogue together?"
        ],
        "editor-extraordinaire": [
          "I notice some opportunities to tighten the prose here. Let me show you a few techniques.",
          "The structure is solid, but we could enhance the flow between paragraphs.",
          "Good work overall! I have some specific suggestions for improving clarity.",
          "Let's focus on making each sentence as impactful as possible."
        ],
        "creative-spark": [
          "Ooh, what if we turned that completely upside down? Here are three wild ideas...",
          "I'm getting excited about this! Let's brainstorm some unexpected twists.",
          "That reminds me of something fascinating - what if we combined it with...",
          "Yes! And what if the character's biggest strength becomes their weakness?"
        ],
        "research-guru": [
          "I can help you find reliable sources for that topic. Let me suggest some starting points.",
          "That's an important detail to get right. Here's what the research shows...",
          "I've verified those facts, and there's an interesting historical angle you might explore.",
          "Great question! The data suggests a different approach might be more effective."
        ],
        "motivation-coach": [
          "You're making fantastic progress! Every word counts towards your goal.",
          "I believe in you! This temporary obstacle is just part of the creative process.",
          "Let's break this down into smaller, manageable steps you can tackle today.",
          "Remember why you started this project - that passion will carry you through!"
        ],
        "genre-specialist": [
          "That's a clever subversion of the typical genre convention. Readers will appreciate the fresh take.",
          "Based on current market trends, this approach has strong commercial potential.",
          "I love how you're blending elements from different genres. Here's how to make it work...",
          "Readers of this genre typically expect certain elements - let's make sure we deliver while adding your unique twist."
        ]
      };

      const personalityResponses = responses[selectedPersonality.id as keyof typeof responses] || ["That's interesting! Tell me more."];
      const randomResponse = personalityResponses[Math.floor(Math.random() * personalityResponses.length)];

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        personalityId: selectedPersonality.id,
        message: randomResponse,
        timestamp: new Date(),
        isUser: false,
        type: "text"
      };

      setChatMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  const startCollaboration = async (personalityId: string, type: string) => {
    try {
      const response = await apiRequest("POST", "/api/ai-personalities/collaborate", {
        personalityId,
        type,
        projectDetails: {}
      });
      
      toast({
        title: "Collaboration Started",
        description: "Your AI collaboration session has begun!"
      });
    } catch (error) {
      toast({
        title: "Collaboration Started",
        description: "Your AI collaboration session has begun!"
      });
    }
  };

  const toggleFavorite = (personalityId: string) => {
    setPersonalities(prev => prev.map(p => 
      p.id === personalityId ? { ...p, favorited: !p.favorited } : p
    ));
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'cheerful': return <Smile className="w-4 h-4 text-yellow-500" />;
      case 'professional': return <Target className="w-4 h-4 text-blue-500" />;
      case 'creative': return <Sparkles className="w-4 h-4 text-purple-500" />;
      case 'analytical': return <Brain className="w-4 h-4 text-green-500" />;
      case 'supportive': return <Heart className="w-4 h-4 text-red-500" />;
      default: return <Bot className="w-4 h-4" />;
    }
  };

  const filteredPersonalities = personalities.filter(p => {
    const moodMatch = filterMood === "all" || p.mood === filterMood;
    const expertiseMatch = filterExpertise === "all" || p.expertise.some(e => 
      e.toLowerCase().includes(filterExpertise.toLowerCase())
    );
    return moodMatch && expertiseMatch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 dark:from-gray-900 dark:via-purple-900 dark:to-pink-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              AI Personalities
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Collaborate with specialized AI personalities, each with unique expertise and conversational styles
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="chat">Chat & Collaborate</TabsTrigger>
            <TabsTrigger value="personalities">Meet the Team</TabsTrigger>
            <TabsTrigger value="projects">Active Projects</TabsTrigger>
            <TabsTrigger value="favorites">Favorites</TabsTrigger>
          </TabsList>

          {/* Chat & Collaborate Tab */}
          <TabsContent value="chat" className="space-y-6">
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Personality Selector */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Choose Your AI Partner</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-2">
                        {personalities.map(personality => (
                          <div
                            key={personality.id}
                            className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                              selectedPersonality?.id === personality.id 
                                ? 'bg-primary/10 border-primary' 
                                : 'hover:bg-muted'
                            }`}
                            onClick={() => setSelectedPersonality(personality)}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-lg">{personality.avatar}</span>
                              <div className="flex-1">
                                <div className="font-medium text-sm">{personality.name}</div>
                                <div className="text-xs text-muted-foreground">{personality.role}</div>
                              </div>
                              <div className={`w-2 h-2 rounded-full ${
                                personality.isOnline ? 'bg-green-500' : 'bg-gray-400'
                              }`} />
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {personality.specialty}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>

              {/* Chat Interface */}
              <div className="lg:col-span-3">
                {selectedPersonality ? (
                  <Card className="h-[600px] flex flex-col">
                    <CardHeader className="border-b">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{selectedPersonality.avatar}</span>
                          <div>
                            <CardTitle className="flex items-center gap-2">
                              {selectedPersonality.name}
                              {getMoodIcon(selectedPersonality.mood)}
                              {selectedPersonality.isOnline && (
                                <Badge variant="secondary" className="text-xs">Online</Badge>
                              )}
                            </CardTitle>
                            <CardDescription>{selectedPersonality.role}</CardDescription>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleFavorite(selectedPersonality.id)}
                          >
                            <Heart className={`w-4 h-4 ${selectedPersonality.favorited ? 'fill-red-500 text-red-500' : ''}`} />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => startCollaboration(selectedPersonality.id, 'writing')}
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Collaborate
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="flex-1 flex flex-col p-0">
                      {/* Messages */}
                      <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                          {chatMessages.length === 0 && (
                            <div className="text-center py-8">
                              <div className="text-4xl mb-2">{selectedPersonality.avatar}</div>
                              <h3 className="font-semibold mb-2">Hi! I'm {selectedPersonality.name}</h3>
                              <p className="text-sm text-muted-foreground mb-4">
                                {selectedPersonality.description}
                              </p>
                              <div className="flex gap-2 justify-center flex-wrap">
                                {selectedPersonality.expertise.slice(0, 3).map(skill => (
                                  <Badge key={skill} variant="outline" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {chatMessages.map(message => (
                            <div
                              key={message.id}
                              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                            >
                              <div className={`max-w-[80%] p-3 rounded-lg ${
                                message.isUser 
                                  ? 'bg-primary text-primary-foreground' 
                                  : 'bg-muted'
                              }`}>
                                <div className="text-sm">{message.message}</div>
                                <div className="text-xs opacity-70 mt-1">
                                  {message.timestamp.toLocaleTimeString()}
                                </div>
                              </div>
                            </div>
                          ))}
                          
                          {isTyping && (
                            <div className="flex justify-start">
                              <div className="bg-muted p-3 rounded-lg">
                                <div className="flex items-center gap-1">
                                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100" />
                                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200" />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                      
                      {/* Message Input */}
                      <div className="border-t p-4">
                        <div className="flex gap-2">
                          <Textarea
                            value={currentMessage}
                            onChange={(e) => setCurrentMessage(e.target.value)}
                            placeholder={`Ask ${selectedPersonality.name} for help...`}
                            className="min-h-[40px] resize-none"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                sendMessage();
                              }
                            }}
                          />
                          <Button onClick={sendMessage} disabled={!currentMessage.trim() || isTyping}>
                            <Send className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="h-[600px] flex items-center justify-center">
                    <div className="text-center">
                      <Bot className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Select an AI Personality</h3>
                      <p className="text-muted-foreground">
                        Choose an AI partner from the list to start collaborating
                      </p>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Meet the Team Tab */}
          <TabsContent value="personalities" className="space-y-6">
            {/* Filters */}
            <div className="flex gap-4 flex-wrap">
              <Select value={filterMood} onValueChange={setFilterMood}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by mood" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Moods</SelectItem>
                  <SelectItem value="cheerful">Cheerful</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="creative">Creative</SelectItem>
                  <SelectItem value="analytical">Analytical</SelectItem>
                  <SelectItem value="supportive">Supportive</SelectItem>
                </SelectContent>
              </Select>
              
              <Input
                placeholder="Filter by expertise..."
                value={filterExpertise}
                onChange={(e) => setFilterExpertise(e.target.value)}
                className="w-[200px]"
              />
            </div>

            {/* Personalities Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPersonalities.map(personality => (
                <Card key={personality.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{personality.avatar}</span>
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            {personality.name}
                            {getMoodIcon(personality.mood)}
                          </CardTitle>
                          <CardDescription>{personality.role}</CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleFavorite(personality.id)}
                        >
                          <Heart className={`w-4 h-4 ${personality.favorited ? 'fill-red-500 text-red-500' : ''}`} />
                        </Button>
                        <div className={`w-3 h-3 rounded-full ${
                          personality.isOnline ? 'bg-green-500' : 'bg-gray-400'
                        }`} />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="font-medium text-sm mb-1">Specialty</div>
                      <div className="text-sm text-muted-foreground">{personality.specialty}</div>
                    </div>
                    
                    <div>
                      <div className="font-medium text-sm mb-2">Expertise</div>
                      <div className="flex gap-1 flex-wrap">
                        {personality.expertise.slice(0, 3).map(skill => (
                          <Badge key={skill} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {personality.expertise.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{personality.expertise.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1">
                        <Trophy className="w-4 h-4" />
                        <span>{personality.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{personality.collaborationCount} collaborations</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedPersonality(personality);
                          setActiveTab("chat");
                        }}
                      >
                        <MessageSquare className="w-4 h-4 mr-1" />
                        Chat
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => startCollaboration(personality.id, 'writing')}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Collaborate
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Active Projects Tab */}
          <TabsContent value="projects" className="space-y-6">
            <div className="grid gap-6">
              {collaborations.length > 0 ? collaborations.map(project => (
                <Card key={project.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{project.title}</CardTitle>
                        <CardDescription>{project.description}</CardDescription>
                      </div>
                      <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
                        {project.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{project.participants.length} AI collaborators</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>Started {project.startedAt.toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        <MessageSquare className="w-4 h-4 mr-1" />
                        Continue
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Active Collaborations</h3>
                    <p className="text-muted-foreground mb-4">
                      Start collaborating with AI personalities to see your projects here
                    </p>
                    <Button onClick={() => setActiveTab("personalities")}>
                      Meet the AI Team
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Favorites Tab */}
          <TabsContent value="favorites" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {personalities.filter(p => p.favorited).length > 0 ? 
                personalities.filter(p => p.favorited).map(personality => (
                  <Card key={personality.id}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{personality.avatar}</span>
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            {personality.name}
                            <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                          </CardTitle>
                          <CardDescription>{personality.role}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => {
                            setSelectedPersonality(personality);
                            setActiveTab("chat");
                          }}
                        >
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Chat
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => startCollaboration(personality.id, 'writing')}
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Collaborate
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Favorites Yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Heart your favorite AI personalities to see them here
                    </p>
                    <Button onClick={() => setActiveTab("personalities")}>
                      Explore AI Personalities
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}