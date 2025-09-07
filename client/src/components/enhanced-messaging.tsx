import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDistanceToNow, format } from "date-fns";
import { 
  MessageCircle, 
  Send,
  Search,
  Users,
  BookOpen,
  User,
  Clock
} from "lucide-react";

interface Message {
  id: number;
  content: string;
  senderId: string;
  receiverId: string;
  bookId?: number;
  isRead: boolean;
  createdAt: string;
  sender: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    profileImageUrl?: string;
  };
  receiver: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    profileImageUrl?: string;
  };
  book?: {
    id: number;
    title: string;
  };
}

interface MessageThread {
  userId: string;
  userName: string;
  userEmail: string;
  userProfileImageUrl?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  bookId?: number;
  bookTitle?: string;
}

interface SendMessageForm {
  receiverId: string;
  content: string;
  bookId?: number;
}

interface EnhancedMessagingProps {
  initialUserId?: string;
  initialBookId?: number;
}

export function EnhancedMessaging({ initialUserId, initialBookId }: EnhancedMessagingProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedThread, setSelectedThread] = useState<string | null>(initialUserId || null);
  const [selectedBookId, setSelectedBookId] = useState<number | undefined>(initialBookId);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get user messages to build thread list
  const { data: userMessages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    queryFn: () => apiRequest<Message[]>("GET", "/api/messages"),
  });

  // Get thread messages when a thread is selected
  const { data: threadMessages = [], isLoading: threadLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages/thread", selectedThread, selectedBookId],
    enabled: !!selectedThread,
    queryFn: () => {
      const url = selectedBookId
        ? `/api/messages/thread/${selectedThread}?bookId=${selectedBookId}`
        : `/api/messages/thread/${selectedThread}`;
      return apiRequest<Message[]>("GET", url);
    },
    refetchInterval: 5000, // Poll for new messages every 5 seconds
  });

  const sendMessageMutation = useMutation({
    mutationFn: (messageData: SendMessageForm) =>
      apiRequest("POST", "/api/messages", messageData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/thread", selectedThread] });
      setNewMessage("");
      toast({
        title: "Message Sent",
        description: "Your message has been delivered.",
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

  const markAsReadMutation = useMutation({
    mutationFn: (messageId: number) =>
      apiRequest("PATCH", `/api/messages/${messageId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    },
  });

  // Build thread list from messages
  const messageThreads: MessageThread[] = userMessages.reduce((threads: MessageThread[], message: Message) => {
    const otherUserId = message.senderId === user?.id ? message.receiverId : message.senderId;
    const otherUser = message.senderId === user?.id ? message.receiver : message.sender;
    
    const existingThread = threads.find(t => 
      t.userId === otherUserId && t.bookId === message.bookId
    );

    if (!existingThread) {
      threads.push({
        userId: otherUserId,
        userName: getUserDisplayName(otherUser),
        userEmail: otherUser.email,
        userProfileImageUrl: otherUser.profileImageUrl,
        lastMessage: message.content,
        lastMessageTime: message.createdAt,
        unreadCount: !message.isRead && message.receiverId === user?.id ? 1 : 0,
        bookId: message.bookId,
        bookTitle: message.book?.title,
      });
    } else {
      // Update with latest message
      if (new Date(message.createdAt) > new Date(existingThread.lastMessageTime)) {
        existingThread.lastMessage = message.content;
        existingThread.lastMessageTime = message.createdAt;
      }
      // Count unread messages
      if (!message.isRead && message.receiverId === user?.id) {
        existingThread.unreadCount++;
      }
    }
    
    return threads;
  }, []);

  // Filter threads based on search
  const filteredThreads = messageThreads.filter(thread =>
    thread.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    thread.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (thread.bookTitle && thread.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !newMessage.trim()) return;

    sendMessageMutation.mutate({
      receiverId: selectedThread,
      content: newMessage,
      bookId: selectedBookId,
    });
  };

  const getUserDisplayName = (user: any) => {
    if (user.firstName || user.lastName) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim();
    }
    return user.email.split("@")[0];
  };

  const getUserInitials = (user: any) => {
    if (user.firstName || user.lastName) {
      return `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`;
    }
    return user.email[0].toUpperCase();
  };

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [threadMessages]);

  // Mark messages as read when opening thread
  useEffect(() => {
    if (threadMessages.length > 0) {
      threadMessages
        .filter((msg: Message) => !msg.isRead && msg.receiverId === user?.id)
        .forEach((msg: Message) => markAsReadMutation.mutate(msg.id));
    }
  }, [threadMessages, user?.id]);

  if (messagesLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Messages</h2>
        <p className="text-gray-600 dark:text-gray-400">Connect with authors, readers, and fellow book enthusiasts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Thread List */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Conversations</CardTitle>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[450px]">
              {filteredThreads.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <MessageCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {searchQuery ? "No matching conversations" : "No conversations yet"}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredThreads.map((thread) => (
                    <div
                      key={`${thread.userId}-${thread.bookId || 'general'}`}
                      className={`p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-100 dark:border-gray-800 ${
                        selectedThread === thread.userId && selectedBookId === thread.bookId
                          ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                          : ""
                      }`}
                      onClick={() => {
                        setSelectedThread(thread.userId);
                        setSelectedBookId(thread.bookId);
                      }}
                    >
                      <div className="flex items-start space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={thread.userProfileImageUrl} />
                          <AvatarFallback className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                            {getUserInitials({ firstName: thread.userName.split(' ')[0], lastName: thread.userName.split(' ')[1], email: thread.userEmail })}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <p className="font-medium text-sm truncate">{thread.userName}</p>
                            {thread.unreadCount > 0 && (
                              <Badge variant="destructive" className="text-xs px-1.5 py-0.5">
                                {thread.unreadCount}
                              </Badge>
                            )}
                          </div>
                          {thread.bookTitle && (
                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-500 mt-1">
                              <BookOpen className="w-3 h-3 mr-1" />
                              <span className="truncate">{thread.bookTitle}</span>
                            </div>
                          )}
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate mt-1">
                            {thread.lastMessage}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                            {formatDistanceToNow(new Date(thread.lastMessageTime), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Message View */}
        <Card className="lg:col-span-2">
          {selectedThread ? (
            <>
              <CardHeader className="pb-3 border-b">
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarImage src={filteredThreads.find(t => t.userId === selectedThread && t.bookId === selectedBookId)?.userProfileImageUrl} />
                    <AvatarFallback className="bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
                      {filteredThreads.find(t => t.userId === selectedThread && t.bookId === selectedBookId)?.userName?.[0] || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">
                      {filteredThreads.find(t => t.userId === selectedThread && t.bookId === selectedBookId)?.userName || "Unknown User"}
                    </CardTitle>
                    {selectedBookId && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                        <BookOpen className="w-3 h-3 mr-1" />
                        {filteredThreads.find(t => t.userId === selectedThread && t.bookId === selectedBookId)?.bookTitle}
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-0 flex flex-col h-[450px]">
                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  {threadLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                      ))}
                    </div>
                  ) : threadMessages.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Start the conversation by sending a message
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {threadMessages.map((message: Message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.senderId === user?.id ? "justify-end" : "justify-start"}`}
                        >
                          <div className={`max-w-[70%] ${
                            message.senderId === user?.id
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                          } rounded-lg px-3 py-2`}>
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                            <div className="flex items-center justify-end mt-1 space-x-1">
                              <Clock className="w-3 h-3 opacity-70" />
                              <span className="text-xs opacity-70">
                                {format(new Date(message.createdAt), "HH:mm")}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </ScrollArea>

                {/* Message Input */}
                <div className="border-t p-4">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <Textarea
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      className="flex-1 min-h-[40px] max-h-[120px] resize-none"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(e);
                        }
                      }}
                    />
                    <Button 
                      type="submit" 
                      size="sm"
                      disabled={sendMessageMutation.isPending || !newMessage.trim()}
                      className="self-end"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </form>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Press Enter to send, Shift+Enter for new line
                  </p>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex items-center justify-center h-full">
              <div className="text-center">
                <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Select a Conversation
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Choose a conversation from the list to start messaging
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}