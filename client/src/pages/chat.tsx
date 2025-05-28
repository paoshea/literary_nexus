import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { MessageThread } from "@/components/message-thread";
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

        {/* Chat Interface */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* AI Chat */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Bot className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-neutral-900">AI Assistant</h2>
              <Badge variant="outline">Instant Response</Badge>
            </div>
            <AIChat bookId={bookId} bookTitle={book?.title} />
          </div>

          {/* Direct Messages */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <MessageCircle className="w-5 h-5 text-secondary" />
              <h2 className="text-lg font-semibold text-neutral-900">
                Direct Messages
              </h2>
              {recipient?.isAuthor && (
                <Badge variant="secondary">With Author</Badge>
              )}
            </div>
            <MessageThread 
              recipientId={userId} 
              bookId={bookId} 
              recipientName={recipientName}
            />
          </div>
        </div>

        {/* Tips */}
        <Card className="mt-8">
          <CardContent className="p-6">
            <h3 className="font-semibold text-neutral-900 mb-3">💡 Chat Tips</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <h4 className="font-medium text-neutral-900 mb-1">AI Assistant</h4>
                <ul className="space-y-1">
                  <li>• Get instant answers about book concepts</li>
                  <li>• Available 24/7 for all verified books</li>
                  <li>• Trained on the author's writing style</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-neutral-900 mb-1">Direct Messages</h4>
                <ul className="space-y-1">
                  <li>• Free quick messages for simple questions</li>
                  <li>• Premium consultations ($25) for detailed guidance</li>
                  <li>• Authors typically respond within 24-48 hours</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
