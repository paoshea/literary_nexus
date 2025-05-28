import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Bot, Send, Sparkles, Book, User } from "lucide-react";

interface AIChatProps {
  bookId?: number;
  bookTitle?: string;
}

interface ChatMessage {
  id: string;
  type: "user" | "ai";
  content: string;
  timestamp: Date;
  sources?: string[];
  followUpSuggestions?: string[];
}

export function AIChat({ bookId, bookTitle }: AIChatProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newQuestion, setNewQuestion] = useState("");

  const aiChatMutation = useMutation({
    mutationFn: (questionData: any) => apiRequest("POST", "/api/ai-chat", questionData),
    onSuccess: (response: any) => {
      const aiMessage: ChatMessage = {
        id: Date.now().toString() + "-ai",
        type: "ai",
        content: response.response,
        timestamp: new Date(),
        sources: response.sources,
        followUpSuggestions: response.followUpSuggestions,
      };
      setMessages(prev => [...prev, aiMessage]);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to get AI response",
        variant: "destructive",
      });
    },
  });

  const handleSendQuestion = () => {
    if (!newQuestion.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: newQuestion,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    // Send to AI
    aiChatMutation.mutate({
      question: newQuestion,
      bookId: bookId || null,
    });

    setNewQuestion("");
  };

  const handleFollowUpClick = (suggestion: string) => {
    setNewQuestion(suggestion);
  };

  const canAskQuestions = () => {
    if (user?.subscriptionTier === "free") {
      // In a real app, you'd track the user's monthly question count
      return true; // For demo purposes
    }
    return true;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2">
          <Bot className="w-5 h-5 text-primary" />
          <span>AI Assistant</span>
          {bookTitle && (
            <Badge variant="outline" className="ml-2 flex items-center space-x-1">
              <Book className="w-3 h-3" />
              <span>{bookTitle}</span>
            </Badge>
          )}
        </CardTitle>
        <div className="text-sm text-gray-600">
          Ask questions about {bookTitle ? "this book" : "any verified book"}. 
          {user?.subscriptionTier === "free" && (
            <span className="text-amber-600 ml-1">
              (5 questions/month on free plan)
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages */}
        <ScrollArea className="flex-1 px-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center max-w-md">
                <Sparkles className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="font-medium mb-2">AI-Powered Book Assistant</h3>
                <p className="text-sm">
                  Ask any question about {bookTitle ? "this book" : "your verified books"}. 
                  The AI has been trained on the author's knowledge and writing style.
                </p>
                {bookTitle && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-medium text-gray-700">Try asking:</p>
                    <div className="space-y-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-left justify-start text-xs"
                        onClick={() => setNewQuestion("What is the main concept in Chapter 1?")}
                      >
                        "What is the main concept in Chapter 1?"
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-left justify-start text-xs"
                        onClick={() => setNewQuestion("How can I apply this book's principles?")}
                      >
                        "How can I apply this book's principles?"
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-xs lg:max-w-md ${message.type === "user" ? "ml-12" : "mr-12"}`}>
                    <div className="flex items-center space-x-2 mb-1">
                      {message.type === "ai" ? (
                        <Bot className="w-4 h-4 text-primary" />
                      ) : (
                        <User className="w-4 h-4 text-gray-600" />
                      )}
                      <span className="text-xs text-gray-500">
                        {message.type === "ai" ? "AI Assistant" : "You"}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                    
                    <div className={`px-4 py-2 rounded-lg ${
                      message.type === "user" 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-blue-50 text-blue-900 border border-blue-200"
                    }`}>
                      <p className="text-sm">{message.content}</p>
                      
                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-current border-opacity-20">
                          <p className="text-xs font-medium mb-1">Sources:</p>
                          <div className="flex flex-wrap gap-1">
                            {message.sources.map((source, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {source}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {message.followUpSuggestions && message.followUpSuggestions.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs text-gray-500">Follow-up questions:</p>
                        {message.followUpSuggestions.map((suggestion, index) => (
                          <Button
                            key={index}
                            variant="ghost"
                            size="sm"
                            className="w-full text-left justify-start text-xs h-auto py-1 px-2"
                            onClick={() => handleFollowUpClick(suggestion)}
                          >
                            {suggestion}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {aiChatMutation.isPending && (
                <div className="flex justify-start mr-12">
                  <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-lg">
                    <Bot className="w-4 h-4 text-primary animate-pulse" />
                    <span className="text-sm text-blue-700">AI is thinking...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        {/* Question Input */}
        <div className="p-4 border-t">
          <div className="flex space-x-2">
            <Textarea
              placeholder={
                bookTitle 
                  ? `Ask a question about "${bookTitle}"...`
                  : "Ask a question about any of your verified books..."
              }
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              className="flex-1 min-h-[60px] resize-none"
              disabled={!canAskQuestions()}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendQuestion();
                }
              }}
            />
            <Button
              onClick={handleSendQuestion}
              disabled={!newQuestion.trim() || aiChatMutation.isPending || !canAskQuestions()}
              size="sm"
              className="px-3"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          
          {!canAskQuestions() && (
            <p className="text-xs text-red-500 mt-2">
              You've reached your monthly question limit. Upgrade for unlimited questions.
            </p>
          )}
          
          {user?.subscriptionTier === "free" && (
            <p className="text-xs text-gray-500 mt-2">
              Free plan: 5 questions per month. 
              <Button variant="link" className="p-0 h-auto text-xs text-primary">
                Upgrade for unlimited questions
              </Button>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
