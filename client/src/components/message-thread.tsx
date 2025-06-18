import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Send, Clock, DollarSign } from "lucide-react";
import type { Message } from "@shared/schema";

interface MessageThreadProps {
  recipientId: string;
  bookId?: number;
  recipientName?: string;
}

export function MessageThread({ recipientId, bookId, recipientName }: MessageThreadProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState("");
  const [messageType, setMessageType] = useState<"direct" | "consultation">("direct");

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["/api/messages/thread", recipientId, bookId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/messages/thread/${recipientId}${bookId ? `/${bookId}` : ""}`);
      return response.json();
    }
        credentials: "include"
      }).then(res => res.json())
  });

  const sendMessageMutation = useMutation({
    mutationFn: (messageData: any) => apiRequest("POST", "/api/messages", messageData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages/thread", recipientId, bookId] });
      setNewMessage("");
      toast({
        title: "Message sent!",
        description: "Your message has been delivered successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const messageData = {
      toUserId: recipientId,
      content: newMessage,
      messageType,
      bookId: bookId || null,
      price: messageType === "consultation" ? "25.00" : "0.00",
    };

    sendMessageMutation.mutate(messageData);
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleString();
  };

  const getMessageBgColor = (message: Message) => {
    if (message.fromUserId === user?.id) {
      return "bg-primary text-primary-foreground ml-12";
    }
    return "bg-muted mr-12";
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <span>
            Conversation with {recipientName || "Author"}
          </span>
          {bookId && (
            <Badge variant="outline" className="ml-2">
              Book Discussion
            </Badge>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages */}
        <ScrollArea className="flex-1 px-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-start space-x-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-16 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <Send className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No messages yet</p>
                <p className="text-sm">Start the conversation!</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              {messages.map((message: Message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.fromUserId === user?.id ? "justify-end" : "justify-start"
                  }`}
                >
                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${getMessageBgColor(message)}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs opacity-70">
                        {message.fromUserId === user?.id ? "You" : recipientName || "Author"}
                      </span>
                      <span className="text-xs opacity-70 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTime(message.createdAt!)}
                      </span>
                    </div>
                    
                    <p className="text-sm">{message.content}</p>
                    
                    {message.price && parseFloat(message.price) > 0 && (
                      <div className="flex items-center mt-2 pt-2 border-t border-current border-opacity-20">
                        <DollarSign className="w-3 h-3 mr-1" />
                        <span className="text-xs font-medium">
                          ${message.price} Premium Message
                        </span>
                      </div>
                    )}
                    
                    {message.messageType === "consultation" && (
                      <Badge variant="secondary" className="mt-2 text-xs">
                        Consultation
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Message Input */}
        <div className="p-4 border-t">
          <div className="space-y-3">
            {/* Message Type Selector */}
            <div className="flex items-center space-x-2">
              <Button
                variant={messageType === "direct" ? "default" : "outline"}
                size="sm"
                onClick={() => setMessageType("direct")}
              >
                Quick Message (Free)
              </Button>
              <Button
                variant={messageType === "consultation" ? "default" : "outline"}
                size="sm"
                onClick={() => setMessageType("consultation")}
              >
                <DollarSign className="w-3 h-3 mr-1" />
                Consultation ($25)
              </Button>
            </div>

            {/* Message Input */}
            <div className="flex space-x-2">
              <Textarea
                placeholder={
                  messageType === "consultation"
                    ? "Ask for detailed consultation..."
                    : "Type your message..."
                }
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 min-h-[60px] resize-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || sendMessageMutation.isPending}
                size="sm"
                className="px-3"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>

            {messageType === "consultation" && (
              <p className="text-xs text-gray-500">
                Consultation messages receive priority response within 24 hours with detailed guidance.
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
