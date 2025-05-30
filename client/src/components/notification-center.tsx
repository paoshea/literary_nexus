import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Notification as NotificationType } from "@shared/schema";
import { formatDistanceToNow, format } from "date-fns";
import { 
  Bell, 
  BellRing, 
  Check, 
  CheckCheck, 
  Clock, 
  Book, 
  Users, 
  MessageSquare, 
  Calendar, 
  Star,
  AlertCircle,
  Info,
  CheckCircle,
  Plus,
  X
} from "lucide-react";

interface Notification {
  id: number;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  relatedEntityType?: string;
  relatedEntityId?: number;
  createdAt: string;
}

const notificationIcons = {
  book: Book,
  session: Calendar,
  message: MessageSquare,
  forum: Users,
  system: AlertCircle,
  info: Info,
  success: CheckCircle,
  default: Bell
};

const notificationColors = {
  book: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  session: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  message: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  forum: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  system: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  info: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  default: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
};

function NotificationItem({ notification, onMarkRead }: { 
  notification: Notification; 
  onMarkRead: (id: number) => void; 
}) {
  const IconComponent = notificationIcons[notification.type as keyof typeof notificationIcons] || notificationIcons.default;
  const colorClass = notificationColors[notification.type as keyof typeof notificationColors] || notificationColors.default;

  const getTimeDisplay = () => {
    const notificationTime = new Date(notification.createdAt);
    const isRecent = Date.now() - notificationTime.getTime() < 24 * 60 * 60 * 1000; // 24 hours

    if (isRecent) {
      return formatDistanceToNow(notificationTime, { addSuffix: true });
    } else {
      return format(notificationTime, "MMM d 'at' h:mm a");
    }
  };

  return (
    <div 
      className={`p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
        !notification.isRead ? 'bg-blue-50 dark:bg-blue-950/20 border-l-4 border-l-blue-500' : ''
      }`}
    >
      <div className="flex items-start space-x-3">
        <div className={`p-2 rounded-full ${colorClass}`}>
          <IconComponent className="h-4 w-4" />
        </div>
        
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <h4 className={`text-sm font-medium ${!notification.isRead ? 'text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'}`}>
              {notification.title}
            </h4>
            {!notification.isRead && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onMarkRead(notification.id)}
                className="h-6 w-6 p-0 hover:bg-blue-100 dark:hover:bg-blue-900"
              >
                <Check className="h-3 w-3" />
              </Button>
            )}
          </div>
          
          <p className={`text-sm ${!notification.isRead ? 'text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-500'}`}>
            {notification.message}
          </p>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 dark:text-gray-600">
              {getTimeDisplay()}
            </span>
            
            <Badge variant="outline" className={`text-xs ${colorClass}`}>
              {notification.type}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();

  // Fetch notifications
  const { data: notifications = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch unread count
  const { data: unreadCountData } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  const unreadCount = unreadCountData?.count || 0;

  // Mark single notification as read
  const markReadMutation = useMutation({
    mutationFn: (notificationId: number) =>
      apiRequest("POST", `/api/notifications/${notificationId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
      toast({
        title: "Marked as read",
        description: "Notification has been marked as read.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark notification as read.",
        variant: "destructive",
      });
    },
  });

  // Mark all notifications as read
  const markAllReadMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/notifications/mark-all-read"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
      toast({
        title: "All notifications marked as read",
        description: "All your notifications have been marked as read.",
        duration: 3000,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark all notifications as read.",
        variant: "destructive",
      });
    },
  });

  // Create test notifications
  const createTestMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/notifications/create-test"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
      toast({
        title: "Test notifications created",
        description: "Sample notifications have been added for testing.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create test notifications.",
        variant: "destructive",
      });
    },
  });

  const handleMarkRead = (notificationId: number) => {
    markReadMutation.mutate(notificationId);
  };

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate();
  };

  // Filter notifications based on active tab
  const getFilteredNotifications = () => {
    if (activeTab === "unread") {
      return notifications.filter((n: Notification) => !n.isRead);
    }
    if (activeTab === "read") {
      return notifications.filter((n: Notification) => n.isRead);
    }
    return notifications;
  };

  const filteredNotifications = getFilteredNotifications();

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          {unreadCount > 0 ? (
            <BellRing className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          ) : (
            <Bell className="h-5 w-5" />
          )}
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl max-h-[80vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Notifications</span>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {unreadCount} unread
                </Badge>
              )}
            </DialogTitle>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => createTestMutation.mutate()}
                disabled={createTestMutation.isPending}
                className="flex items-center space-x-1"
              >
                <Plus className="h-4 w-4" />
                <span>Test</span>
              </Button>
              
              {unreadCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAllRead}
                  disabled={markAllReadMutation.isPending}
                  className="flex items-center space-x-1"
                >
                  <CheckCheck className="h-4 w-4" />
                  <span>Mark all read</span>
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="px-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all" className="flex items-center space-x-2">
                <span>All</span>
                <Badge variant="secondary" className="text-xs">
                  {notifications.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="unread" className="flex items-center space-x-2">
                <span>Unread</span>
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="read" className="flex items-center space-x-2">
                <span>Read</span>
                <Badge variant="outline" className="text-xs">
                  {notifications.length - unreadCount}
                </Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              <ScrollArea className="h-[400px] w-full">
                {isLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : filteredNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 text-center">
                    <Bell className="h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-gray-600 dark:text-gray-400">
                      {activeTab === "unread" 
                        ? "No unread notifications"
                        : activeTab === "read" 
                        ? "No read notifications"
                        : "No notifications yet"
                      }
                    </p>
                  </div>
                ) : (
                  <div className="space-y-0">
                    {filteredNotifications.map((notification: Notification) => (
                      <NotificationItem
                        key={notification.id}
                        notification={notification}
                        onMarkRead={handleMarkRead}
                      />
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Notification Bell component for header
export function NotificationBell() {
  const { data: unreadCountData } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  const unreadCount = unreadCountData?.count || 0;

  return (
    <div className="relative">
      {unreadCount > 0 ? (
        <BellRing className="h-5 w-5 text-blue-600 dark:text-blue-400" />
      ) : (
        <Bell className="h-5 w-5" />
      )}
      {unreadCount > 0 && (
        <Badge 
          variant="destructive" 
          className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs"
        >
          {unreadCount > 9 ? "9+" : unreadCount}
        </Badge>
      )}
    </div>
  );
}