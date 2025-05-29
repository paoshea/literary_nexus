import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { EnhancedMessaging } from "@/components/enhanced-messaging";
import { AIChat } from "@/components/ai-chat";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { MessageCircle, Bot, User, Crown, BookOpen } from "lucide-react";

export default function Chat() {
  const params = useParams();
  const { user } = useAuth();
  const userId = params.userId;
  const bookId = params.bookId ? parseInt(params.bookId) : undefined;

  const { data: recipient } = useQuery({
    queryKey: ["/api/user", userId],
    queryFn: () => 
      fetch(`/api/user/${userId}`, { credentials: "include" })
        .then(res => res.ok ? res.json() : null),
    enabled: !!userId && userId !== user?.id,
  });

  const { data: book } = useQuery({
    queryKey: ["/api/books", bookId],
    queryFn: () => 
      fetch(`/api/books/${bookId}`, { credentials: "include" })
        .then(res => res.ok ? res.json() : null),
    enabled: !!bookId,
  });

  if (!userId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card>
            <CardContent className="p-8 text-center">
              <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-neutral-900 mb-4">Invalid Chat</h1>
              <p className="text-gray-600">Please select a valid conversation.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const recipientName = recipient ? `${recipient.firstName} ${recipient.lastName}` : "User";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <Avatar className="w-12 h-12">
              <AvatarImage src={recipient?.profileImageUrl || ""} alt={recipientName} />
              <AvatarFallback>
                {recipient?.firstName?.charAt(0)}{recipient?.lastName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-serif font-bold text-neutral-900 flex items-center space-x-2">
                <span>{recipientName}</span>
                {recipient?.isAuthor && (
                  <Crown className="w-5 h-5 text-amber-500" />
                )}
              </h1>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                {recipient?.isAuthor && (
                  <Badge variant="outline">Author</Badge>
                )}
                {book && (
                  <div className="flex items-center space-x-1">
                    <BookOpen className="w-3 h-3" />
                    <span>Discussing: {book.title}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {book && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-16 bg-gradient-to-br from-primary to-secondary rounded flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">{book.title}</h3>
                    <p className="text-sm text-gray-600">by {book.author}</p>
                    {book.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {book.description}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Enhanced Messaging Interface */}
        <EnhancedMessaging initialUserId={userId} initialBookId={bookId} />
      </div>
    </div>
  );
}
