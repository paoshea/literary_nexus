import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { EnhancedMessaging } from "@/components/enhanced-messaging";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/navbar";
import { MessageCircle, Bot, User, Crown, BookOpen } from "lucide-react";

export default function Chat() {
  const params = useParams();
  const { user } = useAuth();
  const userId = params.userId;
  const bookId = params.bookId ? parseInt(params.bookId) : undefined;

  const { data: recipient } = useQuery({
    queryKey: ["/api/user", userId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/user/${userId}`);
      return response.ok ? response.json() : null;
    },
    enabled: !!userId && userId !== user?.id,
  });

  const { data: book } = useQuery({
    queryKey: ["/api/books", bookId],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/books/${bookId}`);
      return response.ok ? response.json() : null;
    },
    enabled: !!bookId,
  });

  if (!userId) {
    return <div className="container mx-auto px-4 py-8"><EnhancedMessaging /></div>;
  }

  const recipientName = recipient ? `${recipient.firstName} ${recipient.lastName}` : "User";

  return (
    <div className="container mx-auto px-4 py-8">
      <EnhancedMessaging initialUserId={userId} initialBookId={bookId} />
    </div>
  );
}
