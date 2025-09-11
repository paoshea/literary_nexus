import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { 
  Bell, 
  BellOff, 
  Smartphone, 
  AlertCircle, 
  CheckCircle,
  Settings,
  VolumeX,
  Volume2,
  Vibrate,
  Clock,
  Calendar,
  User,
  BookOpen,
  TrendingUp,
  MessageCircle
} from 'lucide-react';
import { TouchButton } from './touch-optimized-controls';
import { useMobileDetection } from '@/hooks/useMobileDetection';

interface NotificationSettings {
  pushEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  badgeEnabled: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  categories: {
    writing: boolean;
    reading: boolean;
    social: boolean;
    updates: boolean;
    marketing: boolean;
  };
}

export function MobileNotificationSystem() {
  const queryClient = useQueryClient();
  const { hasNotificationSupport, platform } = useMobileDetection();
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');

  // Check notification permission status
  useEffect(() => {
    if ('Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  // Get current notification settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['/api/notifications/settings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/notifications/settings');
      return response.json();
    }
  });

  // Update notification settings
  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: Partial<NotificationSettings>) =>
      apiRequest('PUT', '/api/notifications/settings', newSettings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/settings'] });
    }
  });

  // Request notification permission
  const requestPermission = async () => {
    if (!hasNotificationSupport) return;
    
    try {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      
      if (permission === 'granted') {
        // Enable push notifications
        await updateSettingsMutation.mutateAsync({ pushEnabled: true });
        
        // Send test notification
        new Notification('BookBridge Notifications Enabled', {
          body: 'You\'ll now receive updates about your reading and writing progress.',
          icon: '/icon-192.png',
          badge: '/icon-72.png',
          tag: 'welcome'
        });
      }
    } catch (error) {
      console.error('Failed to request notification permission:', error);
    }
  };
  
  const currentSettings: NotificationSettings = settings || {
    pushEnabled: false,
    soundEnabled: true,
    vibrationEnabled: true,
    badgeEnabled: true,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    },
    categories: {
      writing: true,
      reading: true,
      social: true,
      updates: true,
      marketing: false
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Permission Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Bell className="h-5 w-5 mr-2" />
            Mobile Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!hasNotificationSupport ? (
            <div className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <div className="flex-1 text-sm">
                Notifications not supported on this device
              </div>
            </div>
          ) : permissionStatus === 'denied' ? (
            <div className="flex items-center space-x-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <BellOff className="h-5 w-5 text-red-600" />
              <div className="flex-1">
                <div className="text-sm font-medium text-red-900 dark:text-red-100">
                  Notifications Blocked
                </div>
                <div className="text-xs text-red-700 dark:text-red-300">
                  Enable in browser settings to receive updates
                </div>
              </div>
            </div>
          ) : permissionStatus === 'granted' ? (
            <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div className="flex-1">
                <div className="text-sm font-medium text-green-900 dark:text-green-100">
                  Notifications Enabled
                </div>
                <div className="text-xs text-green-700 dark:text-green-300">
                  You'll receive writing and reading updates
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">
                Stay updated with your reading progress, writing streaks, and community interactions
              </div>
              <TouchButton
                className="w-full"
                onClick={requestPermission}
              >
                <Bell className="h-4 w-4 mr-2" />
                Enable Notifications
              </TouchButton>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notification Settings */}
      {permissionStatus === 'granted' && (
        <>
          {/* Basic Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">Sound</div>
                    <div className="text-xs text-muted-foreground">
                      Play sound for notifications
                    </div>
                  </div>
                </div>
                <Switch
                  checked={currentSettings.soundEnabled}
                  onCheckedChange={(checked) =>
                    updateSettingsMutation.mutate({ soundEnabled: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Vibrate className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">Vibration</div>
                    <div className="text-xs text-muted-foreground">
                      Vibrate device for notifications
                    </div>
                  </div>
                </div>
                <Switch
                  checked={currentSettings.vibrationEnabled}
                  onCheckedChange={(checked) =>
                    updateSettingsMutation.mutate({ vibrationEnabled: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Badge className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">App Badge</div>
                    <div className="text-xs text-muted-foreground">
                      Show unread count on app icon
                    </div>
                  </div>
                </div>
                <Switch
                  checked={currentSettings.badgeEnabled}
                  onCheckedChange={(checked) =>
                    updateSettingsMutation.mutate({ badgeEnabled: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Notification Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notification Types</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <NotificationCategory
                icon={BookOpen}
                title="Writing Progress"
                description="Daily goals, streaks, and milestone achievements"
                enabled={currentSettings.categories.writing}
                onChange={(checked) =>
                  updateSettingsMutation.mutate({
                    categories: { ...currentSettings.categories, writing: checked }
                  })
                }
              />

              <NotificationCategory
                icon={User}
                title="Reading Updates"
                description="New books, reading reminders, and recommendations"
                enabled={currentSettings.categories.reading}
                onChange={(checked) =>
                  updateSettingsMutation.mutate({
                    categories: { ...currentSettings.categories, reading: checked }
                  })
                }
              />

              <NotificationCategory
                icon={MessageCircle}
                title="Social Activity"
                description="Comments, likes, and community interactions"
                enabled={currentSettings.categories.social}
                onChange={(checked) =>
                  updateSettingsMutation.mutate({
                    categories: { ...currentSettings.categories, social: checked }
                  })
                }
              />

              <NotificationCategory
                icon={TrendingUp}
                title="Platform Updates"
                description="New features, announcements, and tips"
                enabled={currentSettings.categories.updates}
                onChange={(checked) =>
                  updateSettingsMutation.mutate({
                    categories: { ...currentSettings.categories, updates: checked }
                  })
                }
              />
            </CardContent>
          </Card>

          {/* Quiet Hours */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Quiet Hours
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Enable Quiet Hours</div>
                  <div className="text-xs text-muted-foreground">
                    Silence notifications during specified times
                  </div>
                </div>
                <Switch
                  checked={currentSettings.quietHours.enabled}
                  onCheckedChange={(checked) =>
                    updateSettingsMutation.mutate({
                      quietHours: { ...currentSettings.quietHours, enabled: checked }
                    })
                  }
                />
              </div>

              {currentSettings.quietHours.enabled && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground">Start Time</label>
                    <input
                      type="time"
                      value={currentSettings.quietHours.start}
                      onChange={(e) =>
                        updateSettingsMutation.mutate({
                          quietHours: { ...currentSettings.quietHours, start: e.target.value }
                        })
                      }
                      className="w-full mt-1 px-3 py-2 border rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">End Time</label>
                    <input
                      type="time"
                      value={currentSettings.quietHours.end}
                      onChange={(e) =>
                        updateSettingsMutation.mutate({
                          quietHours: { ...currentSettings.quietHours, end: e.target.value }
                        })
                      }
                      className="w-full mt-1 px-3 py-2 border rounded-md text-sm"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Platform-specific Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Smartphone className="h-5 w-5 mr-2" />
            {platform === 'ios' ? 'iOS Tips' : platform === 'android' ? 'Android Tips' : 'Mobile Tips'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            {platform === 'ios' ? (
              <>
                <p>• Add BookBridge to your Home Screen for the best experience</p>
                <p>• Notifications work even when the app is closed</p>
                <p>• Use Focus modes to customize notification delivery</p>
              </>
            ) : platform === 'android' ? (
              <>
                <p>• Install the app for native notification support</p>
                <p>• Manage notification channels in Android settings</p>
                <p>• Use Do Not Disturb for quiet hours</p>
              </>
            ) : (
              <>
                <p>• Add this page to your home screen for quick access</p>
                <p>• Notifications require browser permission</p>
                <p>• Keep the browser tab open for best performance</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function NotificationCategory({
  icon: Icon,
  title,
  description,
  enabled,
  onChange
}: {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <div>
          <div className="text-sm font-medium">{title}</div>
          <div className="text-xs text-muted-foreground">{description}</div>
        </div>
      </div>
      <Switch checked={enabled} onCheckedChange={onChange} />
    </div>
  );
}