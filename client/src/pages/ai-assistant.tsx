import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import AiChat from "@/components/ai-chat";
import { DocumentAnalysis } from "@/components/document-analysis";
import { WritingAssistance } from "@/components/writing-assistance";
import { ContentGeneration } from "@/components/content-generation";
import { BookGenerator } from "@/components/book-generator";
import { Bot, MessageSquare, Zap, Settings, BookOpen, Edit3, Users, FileText, PenTool } from "lucide-react";

export default function AiAssistant() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("chat");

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
    <div className="container mx-auto px-4 py-4 md:py-8 max-w-6xl">
      <div className="mb-6 md:mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Bot className="w-6 h-6 md:w-8 md:h-8 text-primary" />
          <h1 className="text-2xl md:text-3xl font-bold">AI Assistant</h1>
        </div>
        <p className="text-sm md:text-base text-muted-foreground">
          Interact with multiple AI models to enhance your writing and engage with your readers
        </p>
      </div>

      {/* Usage Stats */}
      {usageStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 md:mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Queries Used</p>
                  <p className="text-2xl font-bold">{usageStats.queriesUsed || 0}</p>
                </div>
                <Zap className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Tokens</p>
                  <p className="text-2xl font-bold">{usageStats.totalTokens || 0}</p>
                </div>
                <Bot className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Cost</p>
                  <p className="text-2xl font-bold">
                    ${(Number(usageStats.totalCost) || 0).toFixed(4)}
                  </p>
                </div>
                <span className="text-2xl">💰</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Conversations</p>
                  <p className="text-2xl font-bold">{conversations?.length || 0}</p>
                </div>
                <MessageSquare className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 gap-1">
          <TabsTrigger value="chat" className="text-xs md:text-sm">Chat</TabsTrigger>
          <TabsTrigger value="writing" className="text-xs md:text-sm">Writing</TabsTrigger>
          <TabsTrigger value="content" className="text-xs md:text-sm">Content</TabsTrigger>
          <TabsTrigger value="book" className="text-xs md:text-sm">Book Gen</TabsTrigger>
          <TabsTrigger value="document" className="text-xs md:text-sm">Analysis</TabsTrigger>
          <TabsTrigger value="history" className="text-xs md:text-sm">History</TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="space-y-6">
          <AiChat />
        </TabsContent>

        <TabsContent value="writing" className="space-y-6">
          <WritingAssistance />
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <ContentGeneration />
        </TabsContent>

        <TabsContent value="book" className="space-y-6">
          <BookGenerator />
        </TabsContent>

        <TabsContent value="document" className="space-y-6">
          <DocumentAnalysis />
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {aiFeatures.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Card key={feature.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${feature.color}`}>
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="mb-4">
                      {feature.description}
                    </CardDescription>
                    <Button 
                      variant="outline" 
                      onClick={() => setActiveTab("chat")}
                      className="w-full"
                    >
                      Start {feature.title}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Conversations</CardTitle>
              <CardDescription>
                Your recent AI conversations and chat history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {conversations && conversations.length > 0 ? (
                <div className="space-y-4">
                  {conversations.slice(0, 10).map((conv: any) => (
                    <div key={conv.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-medium truncate">{conv.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary">{conv.provider}</Badge>
                          <Badge variant="outline">{conv.model}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {conv.totalMessages} messages
                          </span>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(conv.lastMessageAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
                  <p className="text-muted-foreground mb-4">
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
    </div>
  );
}