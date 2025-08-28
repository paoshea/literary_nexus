import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import {
  Send,
  Search,
  MessageCircle,
  BookOpen,
  Users,
  Star,
  MoreVertical,
  Pin,
  Archive,
  Trash2,
  Circle,
  CheckCircle2,
  Clock,
  User,
  Filter
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface Message {
  id: number;
  fromUserId: string;
  toUserId: string;
  content: string;
  bookId?: number;
  isRead: boolean;
  createdAt: string;
  fromUser: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  toUser: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  book?: {
    id: number;
    title: string;
  };
}

interface Conversation {
  userId: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
    isAuthor?: boolean;
  };
  lastMessage: Message;
  unreadCount: number;
  isPinned?: boolean;
  bookId?: number;
  book?: {
    id: number;
    title: string;
  };
}

export default function EnhancedMessaging() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "unread" | "pinned" | "authors">("all");
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [newMessageRecipient, setNewMessageRecipient] = useState("");
  const [newMessageContent, setNewMessageContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch conversations
  const { data: conversations, isLoading: conversationsLoading } = useQuery<any[]>({
    queryKey: ["/api/messages/conversations"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch messages for selected conversation
  const { data: messages, isLoading: messagesLoading } = useQuery<any[]>({
    queryKey: ["/api/messages/thread", selectedConversation],
    enabled: !!selectedConversation,
    refetchInterval: 5000, // Refresh every 5 seconds when conversation is active
  });

  // Fetch user's books for context
  const { data: userBooks } = useQuery<any[]>({
    queryKey: ["/api/author/books"],
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { toUserId: string; content: string; bookId?: number }) => {
      const response = await apiRequest("POST", "/api/messages", data);
      return response.json();
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: ["/api/messages/thread", selectedConversation] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
      scrollToBottom();
    },
    onError: () => {
      toast({
        title: "Failed to send message",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Mark messages as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (messageId: number) => {
      const response = await apiRequest("PUT", `/api/messages/${messageId}/read`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
    },
  });

  // Pin conversation mutation
  const pinConversationMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("PUT", `/api/messages/conversations/${userId}/pin`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
      toast({
        title: "Conversation pinned",
        description: "This conversation has been pinned to the top.",
      });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Mark messages as read when conversation is opened
    if (selectedConversation && messages) {
      const unreadMessages = messages.filter((msg: Message) => 
        !msg.isRead && msg.toUserId === user?.id
      );
      unreadMessages.forEach((msg: Message) => {
        markAsReadMutation.mutate(msg.id);
      });
    }
  }, [selectedConversation, messages, user?.id]);

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedConversation) return;

    const selectedConv = conversations?.find((conv: Conversation) => conv.userId === selectedConversation);

    sendMessageMutation.mutate({
      toUserId: selectedConversation,
      content: messageText.trim(),
      bookId: selectedConv?.bookId
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getFilteredConversations = () => {
    if (!conversations) return [];

    let filtered = conversations.filter((conv: Conversation) => {
      // Search filter
      if (searchQuery) {
        const userName = `${conv.user.firstName} ${conv.user.lastName}`.toLowerCase();
        const lastMessageContent = conv.lastMessage.content.toLowerCase();
        const bookTitle = conv.book?.title?.toLowerCase() || "";
        
        const query = searchQuery.toLowerCase();
        return userName.includes(query) || 
               lastMessageContent.includes(query) || 
               bookTitle.includes(query);
      }
      return true;
    });

    // Type filter
    switch (filterType) {
      case "unread":
        filtered = filtered.filter((conv: Conversation) => conv.unreadCount > 0);
        break;
      case "pinned":
        filtered = filtered.filter((conv: Conversation) => conv.isPinned);
        break;
      case "authors":
        filtered = filtered.filter((conv: Conversation) => conv.user.isAuthor);
        break;
      default:
        break;
    }

    // Sort: pinned first, then by last message time
    return filtered.sort((a: Conversation, b: Conversation) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime();
    });
  };

  const selectedConv = conversations?.find((conv: Conversation) => conv.userId === selectedConversation);

  if (conversationsLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="lg:col-span-2 h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 h-screen flex flex-col">
      <div className="space-y-2 mb-6">
        <h1 className="text-3xl font-bold">Messages</h1>
        <p className="text-muted-foreground">
          Connect with authors, readers, and collaborators
        </p>
      </div>

      {/* New Message Dialog */}
      <Dialog open={showNewMessage} onOpenChange={setShowNewMessage}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Message</DialogTitle>
            <DialogDescription>
              Send a message to another user on the platform
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="recipient">Recipient User ID</Label>
              <Input
                id="recipient"
                placeholder="Enter user ID (e.g., admin-user-1, test-user-2)"
                value={newMessageRecipient}
                onChange={(e) => setNewMessageRecipient(e.target.value)}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Try: "admin-user-1" or "test-user-2" for testing
              </p>
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Type your message..."
                value={newMessageContent}
                onChange={(e) => setNewMessageContent(e.target.value)}
                rows={4}
              />
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={() => {
                  if (newMessageRecipient.trim() && newMessageContent.trim()) {
                    sendMessageMutation.mutate({
                      toUserId: newMessageRecipient.trim(),
                      content: newMessageContent.trim()
                    });
                    setNewMessageRecipient("");
                    setNewMessageContent("");
                    setShowNewMessage(false);
                  }
                }}
                disabled={!newMessageRecipient.trim() || !newMessageContent.trim() || sendMessageMutation.isPending}
                className="flex-1"
              >
                {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowNewMessage(false);
                  setNewMessageRecipient("");
                  setNewMessageContent("");
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        {/* Conversations Sidebar */}
        <div className="lg:col-span-1 flex flex-col">
          <Card className="flex-1 flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MessageCircle className="w-5 h-5" />
                  <CardTitle className="text-lg">Conversations</CardTitle>
                </div>
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => setShowNewMessage(true)}
                  className="flex items-center space-x-1 bg-primary text-primary-foreground hover:bg-primary/90 border border-primary/20"
                >
                  <Users className="w-4 h-4" />
                  <span>New</span>
                </Button>
              </div>
              
              {/* Search and Filter */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                  <SelectTrigger>
                    <SelectValue>
                      <div className="flex items-center space-x-2">
                        <Filter className="w-4 h-4" />
                        <span>
                          {filterType === "all" && "All Conversations"}
                          {filterType === "unread" && "Unread"}
                          {filterType === "pinned" && "Pinned"}
                          {filterType === "authors" && "Authors"}
                        </span>
                      </div>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Conversations</SelectItem>
                    <SelectItem value="unread">Unread</SelectItem>
                    <SelectItem value="pinned">Pinned</SelectItem>
                    <SelectItem value="authors">Authors</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-full">
                <div className="space-y-1 p-3">
                  {getFilteredConversations().map((conversation: Conversation) => (
                    <div
                      key={conversation.userId}
                      className={`p-3 rounded-lg cursor-pointer transition-colors hover:bg-accent ${
                        selectedConversation === conversation.userId ? "bg-accent" : ""
                      }`}
                      onClick={() => setSelectedConversation(conversation.userId)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="relative">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={conversation.user.profileImageUrl} />
                            <AvatarFallback>
                              {conversation.user.firstName?.[0]}{conversation.user.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          {conversation.unreadCount > 0 && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                              <span className="text-xs text-primary-foreground font-medium">
                                {conversation.unreadCount > 9 ? "9+" : conversation.unreadCount}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <h4 className="text-sm font-medium truncate">
                                {conversation.user.firstName} {conversation.user.lastName}
                              </h4>
                              {conversation.user.isAuthor && (
                                <Badge variant="secondary" className="text-xs">
                                  Author
                                </Badge>
                              )}
                              {conversation.isPinned && (
                                <Pin className="w-3 h-3 text-muted-foreground" />
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatTime(conversation.lastMessage.createdAt)}
                            </span>
                          </div>
                          
                          {conversation.book && (
                            <div className="flex items-center space-x-1 mt-1">
                              <BookOpen className="w-3 h-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground truncate">
                                {conversation.book.title}
                              </span>
                            </div>
                          )}
                          
                          <p className="text-xs text-muted-foreground truncate mt-1">
                            {conversation.lastMessage.content}
                          </p>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => pinConversationMutation.mutate(conversation.userId)}>
                              <Pin className="w-4 h-4 mr-2" />
                              {conversation.isPinned ? "Unpin" : "Pin"}
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Archive className="w-4 h-4 mr-2" />
                              Archive
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                  
                  {getFilteredConversations().length === 0 && (
                    <div className="text-center py-8">
                      <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No conversations</h3>
                      <p className="text-sm text-muted-foreground">
                        {searchQuery || filterType !== "all" 
                          ? "No conversations match your search or filter."
                          : "Start a conversation to connect with other users."
                        }
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Message Thread */}
        <div className="lg:col-span-2 flex flex-col">
          <Card className="flex-1 flex flex-col">
            {selectedConversation && selectedConv ? (
              <>
                {/* Message Header */}
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={selectedConv.user.profileImageUrl} />
                      <AvatarFallback>
                        {selectedConv.user.firstName?.[0]}{selectedConv.user.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium">
                          {selectedConv.user.firstName} {selectedConv.user.lastName}
                        </h3>
                        {selectedConv.user.isAuthor && (
                          <Badge variant="secondary">Author</Badge>
                        )}
                      </div>
                      
                      {selectedConv.book && (
                        <div className="flex items-center space-x-1 mt-1">
                          <BookOpen className="w-3 h-3 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Discussing: {selectedConv.book.title}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <Separator />

                {/* Messages */}
                <CardContent className="flex-1 flex flex-col p-0">
                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                      {messagesLoading ? (
                        <div className="space-y-4">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="animate-pulse">
                              <div className="flex space-x-3">
                                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                                <div className="flex-1 space-y-2">
                                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        messages?.map((message: Message) => (
                          <div
                            key={message.id}
                            className={`flex ${
                              message.fromUserId === user?.id ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[70%] p-3 rounded-lg ${
                                message.fromUserId === user?.id
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted"
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs opacity-70">
                                  {formatTime(message.createdAt)}
                                </span>
                                {message.fromUserId === user?.id && (
                                  <div className="ml-2">
                                    {message.isRead ? (
                                      <CheckCircle2 className="w-3 h-3 opacity-70" />
                                    ) : (
                                      <Circle className="w-3 h-3 opacity-70" />
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>

                  {/* Message Input */}
                  <div className="p-4 border-t">
                    <div className="flex space-x-2">
                      <Textarea
                        placeholder="Type your message..."
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        className="flex-1 min-h-[60px] resize-none"
                        rows={2}
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!messageText.trim() || sendMessageMutation.isPending}
                        size="sm"
                        className="self-end"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </>
            ) : (
              /* No Conversation Selected */
              <CardContent className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-medium mb-2">Select a conversation</h3>
                  <p className="text-muted-foreground">
                    Choose a conversation from the sidebar to start messaging
                  </p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}