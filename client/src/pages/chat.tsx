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
    <div className="container mx-auto px-4 py-8">
      <EnhancedMessaging initialUserId={userId} initialBookId={bookId} />
    </div>
  );
}
