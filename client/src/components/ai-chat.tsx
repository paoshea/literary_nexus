import { useState, useRef, useEffect, type ReactNode } from "react";
import { BookProjectWorkspace } from "@/components/book-project-workspace";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Bot, Send, User, Settings, Zap, DollarSign, Clock } from "lucide-react";
import { SparkleEffect } from "@/components/sparkle-effect";
import { ConfettiBurst, useConfettiOnMilestone } from "@/components/confetti-burst";

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tokensUsed?: number;
  cost?: number;
  responseTime?: number;
  metadata?: { responseTime?: number };
}

interface AiProvider {
  name: string;
  models: string[];
  isConfigured: boolean;
}

interface ConversationStats {
  totalMessages: number;
  totalTokens: number;
  totalCost: number;
  averageResponseTime: number;
}

interface AiChatProps {
  personality?: string;
}

export default function AiChat({ personality }: AiChatProps) {
  return <BookProjectWorkspace>{(bookId, projectPicker) => <ProjectAiChat personality={personality} bookId={bookId} projectPicker={projectPicker} />}</BookProjectWorkspace>;
}

export function ProjectAiChat({ personality, bookId, projectPicker }: AiChatProps & { bookId?: number; projectPicker?: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [message, setMessage] = useState("");
  const [selectedProvider, setSelectedProvider] = useState("openai");
  const [selectedModel, setSelectedModel] = useState("");
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Visual effects state
  const [showSparkles, setShowSparkles] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [sparkleOrigin, setSparkleOrigin] = useState({ x: 50, y: 50 });
  const triggerConfetti = useConfettiOnMilestone();

  // Fetch available AI providers
  const { data: providers, isLoading: providersLoading, isError: providersError, refetch: refetchProviders } = useQuery({
    queryKey: ["/api/ai/providers"],
    enabled: !!user,
  });

  // Fetch conversation messages
  const { data: messages, isLoading: messagesLoading, isError: messagesError, refetch: refetchMessages } = useQuery<ChatMessage[]>({
    queryKey: [`/api/ai/messages/${conversationId}`],
    enabled: !!conversationId,
  });

  // There is no /api/ai/stats route. Derive this session's figures from its saved messages.
  const assistantMessages = messages?.filter(item => item.role === "assistant") ?? [];
  const stats: ConversationStats | undefined = messages?.length ? {
    totalMessages: messages.length,
    totalTokens: messages.reduce((sum, item) => sum + Number(item.tokensUsed || 0), 0),
    totalCost: messages.reduce((sum, item) => sum + Number(item.cost || 0), 0),
    averageResponseTime: assistantMessages.reduce((sum, item) => sum + Number(item.metadata?.responseTime ?? item.responseTime ?? 0), 0) / Math.max(assistantMessages.length, 1),
  } : undefined;

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { message: string; provider?: string; model?: string; personality?: string }) => {
      console.log("Sending AI chat message:", data);
      try {
        if (!conversationId) {
          console.log("Creating new conversation...");
          // Create new conversation first
          const conversationResponse = await apiRequest("POST", "/api/ai/conversations", {
            title: data.message.slice(0, 50) + "...",
            provider: selectedProvider,
            model: selectedModel,
            conversationType: "general",
            bookId
          });
          const conversation = await conversationResponse.json();
          console.log("New conversation created:", conversation.id);
          setConversationId(conversation.id);
          const messageResponse = await apiRequest("POST", `/api/ai/conversations/${conversation.id}/messages`, {
            ...data,
            personality,
            bookId
          });
          return { reply: await messageResponse.json(), conversationId: conversation.id };
        }
        console.log("Sending to existing conversation:", conversationId);
        const messageResponse = await apiRequest("POST", `/api/ai/conversations/${conversationId}/messages`, {
          ...data,
          personality,
          bookId
        });
        return { reply: await messageResponse.json(), conversationId };
      } catch (error) {
        console.error("AI chat error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      setMessage("");
      queryClient.invalidateQueries({ queryKey: [`/api/ai/messages/${data.conversationId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/conversations"] });
      scrollToBottom();
      
      // Trigger visual effects on successful message
      setShowSparkles(true);
      setTimeout(() => setShowSparkles(false), 2000);
      
      // Check for milestones and trigger confetti
      if (data.reply && (data.reply.metadata?.responseTime < 2000 || data.reply.tokensUsed > 500)) {
        setConfettiActive(true);
        setTimeout(() => setConfettiActive(false), 3000);
        triggerConfetti.triggerConfetti();
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Set default model when provider changes
  useEffect(() => {
    if (providers && selectedProvider) {
      const provider = (providers as any).find((p: any) => p.name === selectedProvider);
      if (provider && provider.models.length > 0) {
        setSelectedModel(provider.models[0]);
      }
    }
  }, [selectedProvider, providers]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const configuredProviders = (providers as any)?.filter((p: AiProvider) => p.isConfigured) || [];
    if (configuredProviders.length === 0) {
      toast({
        title: "AI Not Configured",
        description: "Please configure your AI API keys in Settings",
        variant: "destructive",
      });
      return;
    }

    sendMessageMutation.mutate({
      message: message.trim(),
      provider: selectedProvider,
      model: selectedModel,
    });
  };

  const formatCost = (cost: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 4,
    }).format(cost);
  };

  const formatResponseTime = (time: number) => {
    return `${(time / 1000).toFixed(2)}s`;
  };

  if (providersLoading) {
    return (
      <div className="space-y-4">
        {projectPicker}
        <div role="status" aria-label="Loading AI providers" className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (providersError) {
    return <div className="space-y-4">{projectPicker}<Card><CardContent className="pt-6 space-y-3">
      <p role="alert">Could not load AI providers.</p>
      <Button variant="outline" onClick={() => refetchProviders()}>Retry</Button>
    </CardContent></Card></div>;
  }

  const configuredProviders = (providers as any)?.filter((p: AiProvider) => p.isConfigured) || [];

  if (configuredProviders.length === 0) {
    return (
      <div className="space-y-4">
      {projectPicker}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            AI Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Bot className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">AI Not Configured</h3>
          <p className="text-muted-foreground mb-4">
            To start using AI features, please configure your API keys in Settings.
          </p>
          <Button onClick={() => setLocation('/settings')}>
            <Settings className="w-4 h-4 mr-2" />
            Configure AI
          </Button>
        </CardContent>
      </Card>
      </div>
    );
  }

  return (
    <div className="space-y-3 md:space-y-4">
      {projectPicker}
      {/* AI Provider Selection */}
      <Card>
        <CardHeader className="pb-2 md:pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              AI Assistant
            </CardTitle>
            {stats && (
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4" />
                  {stats.totalTokens} tokens
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  {formatCost(stats.totalCost)}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatResponseTime(stats.averageResponseTime)} avg
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3 md:space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Provider</label>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger className="h-9 md:h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {configuredProviders.map((provider: AiProvider) => (
                    <SelectItem key={provider.name} value={provider.name}>
                      <div className="flex items-center gap-2">
                        {provider.name.charAt(0).toUpperCase() + provider.name.slice(1)}
                        <Badge variant="secondary" className="text-xs">
                          {provider.models.length} models
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Model</label>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger className="h-9 md:h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(providers as any)
                    ?.find((p: AiProvider) => p.name === selectedProvider)
                    ?.models.map((model: string) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chat Messages */}
      <Card className="h-80 md:h-96">
        <CardContent className="p-0 h-full flex flex-col">
          <ScrollArea className="flex-1 p-3 md:p-4">
            {messagesLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : messagesError ? (
              <div role="alert" className="space-y-2">
                <p>Could not load this conversation.</p>
                <Button variant="outline" onClick={() => refetchMessages()}>Retry</Button>
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {!messages?.length && <p className="text-sm text-muted-foreground">
                  Start a fresh conversation. Only the selected project's saved instructions will be used.
                </p>}
                {(messages as any)?.map((msg: ChatMessage) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[80%] rounded-lg p-2.5 md:p-3 ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {msg.role === 'user' ? (
                          <User className="w-3.5 h-3.5 md:w-4 md:h-4 mt-0.5 flex-shrink-0" />
                        ) : (
                          <Bot className="w-3.5 h-3.5 md:w-4 md:h-4 mt-0.5 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs md:text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                          {msg.role === 'assistant' && (msg.tokensUsed || msg.cost || msg.responseTime) && (
                            <div className="flex flex-wrap items-center gap-2 md:gap-3 mt-2 text-xs opacity-70">
                              {msg.tokensUsed && (
                                <span>{msg.tokensUsed} tokens</span>
                              )}
                              {msg.cost && (
                                <span>{formatCost(msg.cost)}</span>
                              )}
                              {msg.responseTime && (
                                <span>{formatResponseTime(msg.responseTime)}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </ScrollArea>

          {/* Message Input */}
          <div className="p-3 md:p-4 border-t">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                disabled={sendMessageMutation.isPending}
                className="flex-1 text-sm md:text-base h-9 md:h-10"
              />
              <Button
                type="submit"
                disabled={!message.trim() || sendMessageMutation.isPending}
                size="icon"
                className="h-9 w-9 md:h-10 md:w-10 flex-shrink-0"
              >
                {sendMessageMutation.isPending ? (
                  <div className="animate-spin w-3.5 h-3.5 md:w-4 md:h-4 border-2 border-current border-t-transparent rounded-full" />
                ) : (
                  <Send className="w-3.5 h-3.5 md:w-4 md:h-4" />
                )}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      {/* Visual Effects */}
      <SparkleEffect 
        isActive={showSparkles}
        duration={2000}
        color="#3b82f6"
      />
      
      <ConfettiBurst 
        isActive={confettiActive}
        duration={3000}
        particleCount={50}
        colors={['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b']}
        origin={{ x: 50, y: 80 }}
      />
    </div>
  );
}