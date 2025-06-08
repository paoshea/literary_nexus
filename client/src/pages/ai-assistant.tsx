import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import AiChat from "@/components/ai-chat";
import { DocumentAnalysis } from "@/components/document-analysis";
import { WritingAssistance } from "@/components/writing-assistance";
import { ContentGeneration } from "@/components/content-generation";
import { BookGenerator } from "@/components/book-generator";
import { AiOnboardingGuide } from "@/components/ai-onboarding-guide";
import { NexusPersonalityBadge } from "@/components/nexus-personality-badge";
import { AiPersonalityTips } from "@/components/ai-personality-tips";
import { Bot, MessageSquare, Zap, Settings, BookOpen, Edit3, Users, FileText, PenTool, Sparkles, X, Wand2 } from "lucide-react";

export default function AiAssistant() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("chat");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showInteractiveGuide, setShowInteractiveGuide] = useState(false);
  const [nexusPersonality, setNexusPersonality] = useState<string | null>(null);

  // Check if user is visiting for the first time
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('ai-assistant-onboarding');
    const hasCompletedInteractiveGuide = localStorage.getItem('nexus-onboarding-completed');
    const savedPersonality = localStorage.getItem('nexus-personality');
    
    if (savedPersonality) {
      setNexusPersonality(savedPersonality);
    }
    
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
    
    if (!hasCompletedInteractiveGuide && hasSeenOnboarding) {
      setShowInteractiveGuide(true);
    }
  }, []);

  const handleDismissOnboarding = () => {
    localStorage.setItem('ai-assistant-onboarding', 'true');
    setShowOnboarding(false);
    setShowInteractiveGuide(true);
  };

  const handleStartInteractiveGuide = () => {
    setShowOnboarding(false);
    setShowInteractiveGuide(true);
  };

  const handleCompleteGuide = (personality: string) => {
    setNexusPersonality(personality);
    setShowInteractiveGuide(false);
  };

  const handleStepAction = (stepId: string) => {
    const stepMap: { [key: string]: string } = {
      chat: "chat",
      writing: "writing", 
      content: "content",
      analysis: "document",
      complete: "chat"
    };
    
    if (stepMap[stepId]) {
      setActiveTab(stepMap[stepId]);
    }
  };

  const handleTryTip = (tip: any) => {
    // This would integrate with the chat component to send the example prompt
    setActiveTab("chat");
    // In a real implementation, this would pass the tip.example to the chat component
  };

  const getPersonalityGreeting = () => {
    const personalities = {
      mentor: "Welcome back, fellow storyteller! How can I guide your creative journey today?",
      collaborator: "Hey there, creative genius! Ready to brainstorm some amazing ideas together?",
      analyst: "Greetings. I'm ready to optimize your writing with precision and expertise.",
      storyteller: "Once upon a time, you returned to craft more magical tales. What story shall we weave today?"
    };
    
    return nexusPersonality ? personalities[nexusPersonality as keyof typeof personalities] : null;
  };

  // Fetch user's AI usage stats
  const { data: usageStats } = useQuery({
    queryKey: ["/api/ai/usage-stats"],
    enabled: !!user,
  });

  // Fetch recent conversations
  const { data: conversations } = useQuery({
    queryKey: ["/api/ai/conversations"],
    enabled: !!user,
  });

  const aiFeatures = [
    {
      id: "general",
      title: "General Chat",
      description: "Ask questions, get help with writing, or discuss ideas",
      icon: MessageSquare,
      color: "bg-blue-500",
    },
    {
      id: "writing",
      title: "Writing Assistant", 
      description: "Get help with grammar, style, tone, and structure",
      icon: PenTool,
      color: "bg-green-500",
    },
    {
      id: "document",
      title: "Document Analysis",
      description: "Comprehensive manuscript review and scoring",
      icon: FileText,
      color: "bg-indigo-500",
    },
    {
      id: "book",
      title: "Book Analysis",
      description: "Analyze plot, characters, and narrative structure",
      icon: BookOpen,
      color: "bg-purple-500",
    },
    {
      id: "collaboration",
      title: "Reader Engagement",
      description: "Generate discussion questions and reader guides", 
      icon: Users,
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="container mx-auto p-2 sm:p-3 md:p-4 lg:p-6 max-w-7xl">
      {/* Header with Nexus introduction */}
      <div className="mb-3 sm:mb-4 md:mb-6 lg:mb-8">
        <div className="flex flex-col gap-2 sm:gap-3 mb-2">
          <div className="flex items-start gap-2 sm:gap-3">
            <div className="relative flex-shrink-0">
              <Bot className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-primary" />
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 text-yellow-500" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold leading-tight">
                Meet Nexus
              </h1>
              <p className="text-sm sm:text-base md:text-lg lg:text-xl font-normal text-muted-foreground">
                Your AI Writing Companion
              </p>
            </div>
          </div>
          {nexusPersonality && (
            <div className="flex items-center gap-2 pl-7 sm:pl-9 md:pl-10 lg:pl-11">
              <NexusPersonalityBadge personality={nexusPersonality} size="sm" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowInteractiveGuide(true)}
                className="text-xs px-2 py-1 h-6"
                title="Change personality"
              >
                <Settings className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground">
          Advanced AI-powered writing tools, document analysis, and creative assistance to elevate your storytelling
        </p>
      </div>

      {/* Onboarding Welcome Message */}
      {showOnboarding && (
        <Alert className="mb-3 sm:mb-4 md:mb-6 border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
              <div className="bg-blue-500 p-1.5 sm:p-2 rounded-full flex-shrink-0">
                <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <AlertTitle className="text-blue-900 dark:text-blue-100 text-sm sm:text-base">
                  Welcome to Nexus!
                </AlertTitle>
                <AlertDescription className="text-blue-800 dark:text-blue-200 mt-1 text-xs sm:text-sm">
                  I'm your personal AI writing companion. I can help you with writing assistance, content generation, document analysis, and book creation.
                  <div className="mt-2 sm:mt-3 flex flex-col sm:flex-row gap-2">
                    <Button 
                      size="sm" 
                      onClick={handleStartInteractiveGuide}
                      className="bg-blue-600 hover:bg-blue-700 text-xs sm:text-sm h-8 sm:h-9"
                    >
                      <Wand2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                      Interactive Setup
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleDismissOnboarding}
                      className="text-xs sm:text-sm h-8 sm:h-9"
                    >
                      Skip for Now
                    </Button>
                  </div>
                </AlertDescription>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleDismissOnboarding}
              className="flex-shrink-0 h-6 w-6 sm:h-8 sm:w-8 p-0 text-blue-600 hover:text-blue-800 dark:text-blue-400"
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4" />
            </Button>
          </div>
        </Alert>
      )}

      {/* Personalized Greeting for Returning Users */}
      {nexusPersonality && !showOnboarding && (
        <Alert className="mb-4 sm:mb-6 border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <div className="flex items-start gap-3">
            <div className="bg-green-500 p-2 rounded-full">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <AlertDescription className="text-green-800 dark:text-green-200">
                {getPersonalityGreeting()}
              </AlertDescription>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowInteractiveGuide(true)}
              className="text-green-600 hover:text-green-800 dark:text-green-400"
              title="Restart Interactive Guide"
            >
              <Wand2 className="w-4 h-4" />
            </Button>
          </div>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-3 sm:space-y-4 md:space-y-6">
        <div className="w-full overflow-x-auto">
          <TabsList className="grid w-full min-w-[480px] grid-cols-6 gap-0.5 sm:gap-1 h-auto p-1 sm:min-w-0">
            <TabsTrigger value="chat" className="text-xs sm:text-sm py-1.5 sm:py-2 px-1 sm:px-2 whitespace-nowrap">Chat</TabsTrigger>
            <TabsTrigger value="writing" className="text-xs sm:text-sm py-1.5 sm:py-2 px-1 sm:px-2 whitespace-nowrap">Writing</TabsTrigger>
            <TabsTrigger value="content" className="text-xs sm:text-sm py-1.5 sm:py-2 px-1 sm:px-2 whitespace-nowrap">Content</TabsTrigger>
            <TabsTrigger value="book" className="text-xs sm:text-sm py-1.5 sm:py-2 px-1 sm:px-2 whitespace-nowrap">Book Gen</TabsTrigger>
            <TabsTrigger value="document" className="text-xs sm:text-sm py-1.5 sm:py-2 px-1 sm:px-2 whitespace-nowrap">Analysis</TabsTrigger>
            <TabsTrigger value="history" className="text-xs sm:text-sm py-1.5 sm:py-2 px-1 sm:px-2 whitespace-nowrap">History</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="chat" className="space-y-3 sm:space-y-4 md:space-y-6">
          <div className="flex flex-col lg:grid lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
            <div className="lg:col-span-2 order-1">
              <AiChat personality={nexusPersonality || undefined} />
            </div>
            {nexusPersonality && (
              <div className="lg:col-span-1 order-2 lg:order-none">
                <div className="lg:sticky lg:top-6">
                  <AiPersonalityTips 
                    currentPersonality={nexusPersonality}
                    onTryTip={handleTryTip}
                  />
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="writing" className="space-y-3 sm:space-y-4 md:space-y-6">
          <WritingAssistance />
        </TabsContent>

        <TabsContent value="content" className="space-y-3 sm:space-y-4 md:space-y-6">
          <ContentGeneration />
        </TabsContent>

        <TabsContent value="book" className="space-y-3 sm:space-y-4 md:space-y-6">
          <BookGenerator />
        </TabsContent>

        <TabsContent value="document" className="space-y-3 sm:space-y-4 md:space-y-6">
          <DocumentAnalysis />
        </TabsContent>

        <TabsContent value="features" className="space-y-3 sm:space-y-4 md:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
            {aiFeatures.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Card key={feature.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader className="p-3 sm:p-4 md:p-6">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className={`p-1.5 sm:p-2 rounded-lg ${feature.color}`}>
                        <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
                      </div>
                      <CardTitle className="text-sm sm:text-base md:text-lg">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
                    <CardDescription className="mb-3 sm:mb-4 text-xs sm:text-sm">
                      {feature.description}
                    </CardDescription>
                    <Button 
                      variant="outline" 
                      onClick={() => setActiveTab("chat")}
                      className="w-full text-xs sm:text-sm h-8 sm:h-9"
                    >
                      Start {feature.title}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-3 sm:space-y-4 md:space-y-6">
          {/* Usage Stats moved here - after tabs for lower priority */}
          {usageStats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Queries Used</p>
                      <p className="text-lg sm:text-2xl font-bold">{(usageStats as any)?.queriesUsed || 0}</p>
                    </div>
                    <Zap className="w-5 h-5 sm:w-8 sm:h-8 text-blue-500 self-start sm:self-auto" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Total Tokens</p>
                      <p className="text-lg sm:text-2xl font-bold">{(usageStats as any)?.totalTokens || 0}</p>
                    </div>
                    <Bot className="w-5 h-5 sm:w-8 sm:h-8 text-green-500 self-start sm:self-auto" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Total Cost</p>
                      <p className="text-lg sm:text-2xl font-bold">
                        ${(Number((usageStats as any)?.totalCost) || 0).toFixed(4)}
                      </p>
                    </div>
                    <span className="text-lg sm:text-2xl self-start sm:self-auto">💰</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Conversations</p>
                      <p className="text-lg sm:text-2xl font-bold">{Array.isArray(conversations) ? conversations.length : 0}</p>
                    </div>
                    <MessageSquare className="w-5 h-5 sm:w-8 sm:h-8 text-purple-500 self-start sm:self-auto" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader className="p-3 sm:p-4 md:p-6">
              <CardTitle className="text-base sm:text-lg">Recent Conversations</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Your recent AI conversations and chat history
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 md:p-6">
              {Array.isArray(conversations) && conversations.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  {conversations.slice(0, 10).map((conv: any) => (
                    <div key={conv.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border rounded-lg gap-2 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate text-sm sm:text-base">{conv.title}</h3>
                        <div className="flex flex-wrap items-center gap-1 sm:gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">{conv.provider}</Badge>
                          <Badge variant="outline" className="text-xs">{conv.model}</Badge>
                          <span className="text-xs sm:text-sm text-muted-foreground">
                            {conv.totalMessages} messages
                          </span>
                        </div>
                      </div>
                      <div className="text-xs sm:text-sm text-muted-foreground shrink-0">
                        {new Date(conv.lastMessageAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8">
                  <MessageSquare className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-muted-foreground" />
                  <h3 className="text-base sm:text-lg font-semibold mb-2">No conversations yet</h3>
                  <p className="text-muted-foreground mb-3 sm:mb-4 text-sm sm:text-base">
                    Start your first AI conversation to see it here
                  </p>
                  <Button onClick={() => setActiveTab("chat")}>
                    Start Chatting
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Configuration</CardTitle>
              <CardDescription>
                Manage your AI settings and API configurations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Settings className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">AI Settings</h3>
                <p className="text-muted-foreground mb-4">
                  Configure your AI providers and preferences in the main settings page
                </p>
                <Button onClick={() => setLocation('/settings')}>
                  <Settings className="w-4 h-4 mr-2" />
                  Open Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Interactive Onboarding Guide */}
      <AiOnboardingGuide
        isOpen={showInteractiveGuide}
        onClose={() => setShowInteractiveGuide(false)}
        onComplete={handleCompleteGuide}
        onStepAction={handleStepAction}
      />
    </div>
  );
}