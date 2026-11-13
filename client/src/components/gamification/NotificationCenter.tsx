// client/src/components/gamification/NotificationCenter.tsx
import { useState, useEffect } from 'react';
import { Bell, Check, X, Settings, Clock, Star, Trophy, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface NotificationData {
  id: number;
  userId: string;
  type: 'achievement' | 'level_up' | 'milestone' | 'daily_summary' | 'weekly_highlight' | 'monthly_report';
  title: string;
  message: string;
  content: string;
  data?: any;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  isRead: boolean;
  createdAt: Date | string;
  scheduledFor?: Date | string;
}

interface NotificationSettings {
  userId: string;
  enableRealTime: boolean;
  enableDailySummary: boolean;
  enableWeeklyHighlights: boolean;
  enableMonthlyReports: boolean;
  enableAchievements: boolean;
  enableMilestones: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  preferredTime?: string;
}

const notificationIcons = {
  achievement: Trophy,
  level_up: Star,
  milestone: Target,
  daily_summary: Clock,
  weekly_highlight: Bell,
  monthly_report: Bell
} as const;

const priorityColors = {
  low: 'text-gray-500',
  normal: 'text-blue-500',
  high: 'text-amber-500',
  urgent: 'text-red-500'
} as const;

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const queryClient = useQueryClient();

  // Fetch notifications (typed)
  const { data: notifications = [], isLoading } = useQuery<NotificationData[]>({
    queryKey: ['/api/notifications'],
    refetchInterval: 30000 // Poll every 30 seconds
  });

  // Fetch notification settings
  const { data: settings } = useQuery<NotificationSettings>({
    queryKey: ['/api/notifications/settings']
  });

  // Mark notification as read
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH'
      });
      if (!response.ok) throw new Error('Failed to mark as read');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    }
  });

  // Mark all as read
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/notifications/mark-all-read', {
        method: 'PATCH'
      });
      if (!response.ok) throw new Error('Failed to mark all as read');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    }
  });

  // Update notification settings
  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: Partial<NotificationSettings>) => {
      const response = await fetch('/api/notifications/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      if (!response.ok) throw new Error('Failed to update settings');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/settings'] });
    }
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = (notificationId: number) => {
    markAsReadMutation.mutate(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  const handleSettingChange = (key: keyof NotificationSettings, value: boolean | string) => {
    if (settings) {
      updateSettingsMutation.mutate({ [key]: value });
    }
  };

  const formatTimeAgo = (date: Date | string) => {
    const now = new Date();
    const d = new Date(date);
    const diff = now.getTime() - d.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-96 p-0" align="end">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Notifications</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(!showSettings)}
                >
                  <Settings className="w-4 h-4" />
                </Button>
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleMarkAllAsRead}
                    disabled={markAllAsReadMutation.isPending}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {showSettings && settings && (
              <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b">
                <h4 className="font-medium mb-3">Notification Settings</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="realtime">Real-time notifications</Label>
                    <Switch
                      id="realtime"
                      checked={settings.enableRealTime}
                      onCheckedChange={(checked) => handleSettingChange('enableRealTime', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="achievements">Achievement unlocks</Label>
                    <Switch
                      id="achievements"
                      checked={settings.enableAchievements}
                      onCheckedChange={(checked) => handleSettingChange('enableAchievements', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="milestones">Milestone celebrations</Label>
                    <Switch
                      id="milestones"
                      checked={settings.enableMilestones}
                      onCheckedChange={(checked) => handleSettingChange('enableMilestones', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="daily">Daily summaries</Label>
                    <Switch
                      id="daily"
                      checked={settings.enableDailySummary}
                      onCheckedChange={(checked) => handleSettingChange('enableDailySummary', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="weekly">Weekly highlights</Label>
                    <Switch
                      id="weekly"
                      checked={settings.enableWeeklyHighlights}
                      onCheckedChange={(checked) => handleSettingChange('enableWeeklyHighlights', checked)}
                    />
                  </div>
                </div>
              </div>
            )}

            <ScrollArea className="h-96">
              {isLoading ? (
                <div className="p-4 text-center text-gray-500">
                  Loading notifications...
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No notifications yet</p>
                  <p className="text-xs mt-1">Complete achievements to start receiving updates!</p>
                </div>
              ) : (
                <div className="divide-y">
                  {notifications.map((notification) => {
                    const IconComponent = notificationIcons[notification.type];
                    const priorityColor = priorityColors[notification.priority];

                    return (
                      <div
                        key={notification.id}
                        className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                          !notification.isRead ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-full bg-gray-100 dark:bg-gray-700 ${priorityColor}`}>
                            <IconComponent className="w-4 h-4" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className={`text-sm font-medium ${!notification.isRead ? 'text-gray-900 dark:text-gray-100' : 'text-gray-700 dark:text-gray-300'}`}>
                                {notification.title}
                              </h4>
                              {!notification.isRead && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleMarkAsRead(notification.id)}
                                  className="h-6 w-6 p-0"
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              )}
                            </div>

                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                              {notification.content || notification.message}
                            </p>

                            <div className="flex items-center justify-between">
                              <Badge variant="outline" className="text-xs capitalize">
                                {notification.type.replace('_', ' ')}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {formatTimeAgo(notification.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}
