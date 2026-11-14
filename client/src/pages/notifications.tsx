import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, CheckCheck, Trash2, Filter, MessageCircle, BookOpen, Users, Calendar, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useRealTimeNotifications } from "@/components/notification-system";
import { formatDistanceToNow } from "date-fns";

interface Notification {
  id: number;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  data?: any;
  createdAt: string;
}

export default function NotificationsPage() {
  const [filterType, setFilterType] = useState<string>("all");
  const [filterRead, setFilterRead] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Enable real-time notifications
  useRealTimeNotifications();

  // Get notifications
  const { data: notifications = [], isLoading, error: listError } = useQuery({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000,
  });

  // Get unread count
  const { data: unreadCount } = useQuery({
    queryKey: ["/api/notifications/unread-count"],
    refetchInterval: 15000,
  });

  // Type-safe access to data
  const notificationList = notifications as Notification[];
  const unreadCountData = unreadCount as { count: number } | undefined;

  // Mark notification as read
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      const response = await apiRequest("PATCH", `/api/notifications/${notificationId}/read`);
      if (!(await response.json()).success) throw new Error("Notification was not updated");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark notification as read",
        variant: "destructive",
      });
    },
  });

  // Mark all notifications as read
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PATCH", "/api/notifications/mark-all-read");
      if (!(await response.json()).success) throw new Error("Notifications were not updated");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
      toast({
        title: "Success",
        description: "All notifications marked as read",
        duration: 3000,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark all notifications as read",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/notifications/${id}`);
      if (!(await response.json()).success) throw new Error("Notification was not deleted");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
    onError: () => toast({ title: "Error", description: "Failed to delete notification", variant: "destructive" }),
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageCircle className="h-5 w-5 text-blue-500" />;
      case 'book_submission':
      case 'book_update':
        return <BookOpen className="h-5 w-5 text-green-500" />;
      case 'author_activity':
        return <Users className="h-5 w-5 text-purple-500" />;
      case 'live_session':
        return <Calendar className="h-5 w-5 text-orange-500" />;
      case 'forum_reply':
        return <MessageCircle className="h-5 w-5 text-indigo-500" />;
      case 'reading_progress':
        return <BookOpen className="h-5 w-5 text-teal-500" />;
      case 'system':
        return <Settings className="h-5 w-5 text-gray-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  const getNotificationTypeLabel = (type: string) => {
    switch (type) {
      case 'message':
        return 'Messages';
      case 'book_submission':
      case 'book_update':
        return 'Books';
      case 'author_activity':
        return 'Authors';
      case 'live_session':
        return 'Live Sessions';
      case 'forum_reply':
        return 'Forum';
      case 'reading_progress':
        return 'Reading';
      case 'system':
        return 'System';
      default:
        return 'Other';
    }
  };

  // Filter notifications
  const filteredNotifications = notificationList.filter((notification: Notification) => {
    const typeMatch = filterType === "all" || notification.type === filterType;
    const readMatch = filterRead === "all" || 
      (filterRead === "unread" && !notification.isRead) ||
      (filterRead === "read" && notification.isRead);
    return typeMatch && readMatch;
  });

  // Group notifications by type for the overview
  const notificationsByType = notificationList.reduce((acc: any, notification: Notification) => {
    const type = notification.type;
    if (!acc[type]) {
      acc[type] = { total: 0, unread: 0 };
    }
    acc[type].total++;
    if (!notification.isRead) {
      acc[type].unread++;
    }
    return acc;
  }, {});

  const handleMarkAsRead = (notificationId: number) => {
    markAsReadMutation.mutate(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const totalUnread = unreadCountData?.count || 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Stay updated with your platform activity
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {totalUnread > 0 && (
              <Badge variant="destructive" className="mr-2">
                {totalUnread} unread
              </Badge>
            )}
            <Button
              onClick={handleMarkAllAsRead}
              disabled={markAllAsReadMutation.isPending || totalUnread === 0}
              variant="outline"
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Mark all read
            </Button>
          </div>
        </div>
      </div>

      {listError && <p role="alert" className="text-destructive">Could not load notifications. Please try again.</p>}
      <Tabs defaultValue="notifications" className="space-y-6">
        <TabsList>
          <TabsTrigger value="notifications">All Notifications</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* All Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-500" />
                  <Label htmlFor="type-filter">Type:</Label>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="message">Messages</SelectItem>
                      <SelectItem value="book_submission">Books</SelectItem>
                      <SelectItem value="live_session">Live Sessions</SelectItem>
                      <SelectItem value="forum_reply">Forum</SelectItem>
                      <SelectItem value="reading_progress">Reading</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <Label htmlFor="read-filter">Status:</Label>
                  <Select value={filterRead} onValueChange={setFilterRead}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="unread">Unread</SelectItem>
                      <SelectItem value="read">Read</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications List */}
          <Card>
            <CardHeader>
              <CardTitle>
                Notifications ({filteredNotifications.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="text-center py-12">
                  <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    No notifications found
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    {filterType !== "all" || filterRead !== "all" 
                      ? "Try adjusting your filters to see more notifications"
                      : "You'll see updates about your activity here"
                    }
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-96">
                  <div className="divide-y">
                    {filteredNotifications.map((notification: Notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                          !notification.isRead ? 'bg-blue-50 dark:bg-blue-950/20 border-l-4 border-l-blue-500' : ''
                        }`}
                      >
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <h4 className={`text-sm font-medium ${
                                  !notification.isRead ? 'text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'
                                }`}>
                                  {notification.title}
                                </h4>
                                <Badge variant="outline" className="text-xs">
                                  {getNotificationTypeLabel(notification.type)}
                                </Badge>
                                {!notification.isRead && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                                )}
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-500">
                                  {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                </span>
                                {!notification.isRead && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    aria-label={`Mark ${notification.title} as read`}
                                    onClick={() => handleMarkAsRead(notification.id)}
                                    disabled={markAsReadMutation.isPending}
                                  >
                                    <Check className="h-3 w-3" />
                                  </Button>
                                )}
                                <Button size="sm" variant="ghost" aria-label={`Delete ${notification.title}`}
                                  disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(notification.id)}>
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                            <p className={`text-sm mt-1 ${
                              !notification.isRead ? 'text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-500'
                            }`}>
                              {notification.message}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(notificationsByType).map(([type, stats]: [string, any]) => (
              <Card key={type}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {getNotificationTypeLabel(type)}
                  </CardTitle>
                  {getNotificationIcon(type)}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.total}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.unread > 0 ? `${stats.unread} unread` : 'All read'}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Configure how you want to receive notifications
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="realtime">Real-time notifications</Label>
                    <p className="text-xs text-gray-500">
                      Receive instant notifications via WebSocket
                    </p>
                  </div>
                  <Switch id="realtime" defaultChecked />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="toast">Toast notifications</Label>
                    <p className="text-xs text-gray-500">
                      Show popup notifications in the browser
                    </p>
                  </div>
                  <Switch id="toast" defaultChecked />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="email">Email notifications</Label>
                    <p className="text-xs text-gray-500">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch id="email" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}