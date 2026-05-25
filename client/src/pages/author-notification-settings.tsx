import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import {
  Clock,
  Calendar,
  Bell,
  Settings2,
  BarChart3,
  Target,
  Award,
  TrendingUp,
  Save,
  Send,
  Zap,
  Inbox,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';

interface PendingDigestItem {
  id: number;
  partner: string;
  bookId: number;
  bookTitle: string;
  outcome: 'success' | 'failure' | 'queued' | string;
  message: string;
  externalId: string | null;
  listingUrl: string | null;
  submissionId: number | null;
  authFailure: boolean | null;
  createdAt: string | null;
}

const PARTNER_LABELS: Record<string, string> = {
  amazon_kdp: 'Amazon KDP',
  draft2digital: 'Draft2Digital',
};
const partnerLabel = (p: string) => PARTNER_LABELS[p] || p;

interface NotificationSettings {
  id?: number;
  userId: string;
  endOfDayEnabled: boolean;
  dailyStreakEnabled: boolean;
  weeklyEnabled: boolean;
  biWeeklyEnabled: boolean;
  monthlyEnabled: boolean;
  yearlyEnabled: boolean;
  endOfDayTime: string;
  weeklyDay: string;
  monthlyDay: number;
  includePeriodStats: boolean;
  includeCumulativeStats: boolean;
  includeMotivationalContent: boolean;
  includeGoalProgress: boolean;
  includeMilestoneProgress: boolean;
  analyticsDetail: string;
  partnerPublishSuccessEnabled?: boolean;
  partnerPublishFailureEnabled?: boolean;
  partnerPublishDigestEnabled?: boolean;
  partnerPublishDigestTime?: string;
  partnerPublishDigestTimezone?: string;
}

interface IntlWithSupportedValues {
  supportedValuesOf?: (key: 'timeZone') => string[];
}

function listTimezones(): string[] {
  const intl: IntlWithSupportedValues = Intl;
  if (typeof intl.supportedValuesOf === 'function') {
    try {
      return intl.supportedValuesOf('timeZone');
    } catch {
      // fall through
    }
  }
  // Minimal fallback list for older runtimes; the input is also free-text.
  return [
    'UTC',
    'America/Los_Angeles',
    'America/Denver',
    'America/Chicago',
    'America/New_York',
    'America/Sao_Paulo',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Africa/Johannesburg',
    'Asia/Dubai',
    'Asia/Kolkata',
    'Asia/Singapore',
    'Asia/Tokyo',
    'Australia/Sydney',
    'Pacific/Auckland',
  ];
}

function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export default function AuthorNotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settingsData, isLoading } = useQuery({
    queryKey: ['/api/author/notification-settings'],
    queryFn: () => fetch('/api/author/notification-settings').then(res => res.json())
  });

  const { data: pendingDigestData, isLoading: isPendingLoading } = useQuery<{ items: PendingDigestItem[] }>({
    queryKey: ['/api/author/notification-settings/partner-publish-digest'],
    queryFn: () =>
      fetch('/api/author/notification-settings/partner-publish-digest').then((res) => res.json()),
    refetchInterval: 30_000,
  });
  const pendingItems: PendingDigestItem[] = pendingDigestData?.items ?? [];

  const flushDigestMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest(
        'POST',
        '/api/author/notification-settings/partner-publish-digest/flush',
      );
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['/api/author/notification-settings/partner-publish-digest'],
      });
      toast({
        title: 'Digest sent',
        description: 'Your queued partner publish results were delivered.',
      });
    },
    onError: () => {
      toast({
        title: 'Could not send digest',
        description: 'Something went wrong flushing the digest. Try again in a moment.',
        variant: 'destructive',
      });
    },
  });

  const promoteItemMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest(
        'POST',
        `/api/author/notification-settings/partner-publish-digest/promote/${id}`,
      );
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['/api/author/notification-settings/partner-publish-digest'],
      });
      toast({
        title: 'Promoted to instant alert',
        description: 'This item was sent as its own notification.',
      });
    },
    onError: () => {
      toast({
        title: 'Could not promote item',
        description: 'Something went wrong promoting this item. Try again in a moment.',
        variant: 'destructive',
      });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: Partial<NotificationSettings>) =>
      fetch('/api/author/notification-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/author/notification-settings'] });
      toast({
        title: "Settings Updated",
        description: "Your notification preferences have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update notification settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (settingsData) {
      // Only fill in the browser zone when the field is genuinely unset.
      // A persisted "UTC" choice must remain UTC across reloads.
      const tz = settingsData.partnerPublishDigestTimezone;
      const next: NotificationSettings = {
        ...settingsData,
        partnerPublishDigestTimezone:
          typeof tz === 'string' && tz.length > 0 ? tz : browserTimezone(),
      };
      setSettings(next);
    }
  }, [settingsData]);

  const handleSettingChange = (key: keyof NotificationSettings, value: any) => {
    if (!settings) return;
    const updatedSettings = { ...settings, [key]: value };
    setSettings(updatedSettings);
  };

  const handleSave = () => {
    if (!settings) return;
    updateSettingsMutation.mutate(settings);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-4 sm:py-8 px-4 sm:px-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="container mx-auto py-4 sm:py-8 px-4 sm:px-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <Settings2 className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Settings Found</h3>
            <p className="text-muted-foreground text-center mb-4">
              Your notification settings will be created automatically when you save your preferences.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-4 sm:py-8 px-4 sm:px-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Notification Settings</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Personalize your writing motivation and analytics notifications
          </p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={updateSettingsMutation.isPending}
          className="w-full sm:w-auto"
        >
          <Save className="h-4 w-4 mr-2" />
          {updateSettingsMutation.isPending ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>

      <div className="grid gap-6">
        {/* Notification Frequency */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Frequency
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Choose when you want to receive writing progress notifications
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">End of Day Summary</Label>
                  <p className="text-xs text-muted-foreground">Daily progress recap</p>
                </div>
                <Switch
                  checked={settings.endOfDayEnabled}
                  onCheckedChange={(checked) => handleSettingChange('endOfDayEnabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Daily Streak Count</Label>
                  <p className="text-xs text-muted-foreground">Writing streak updates</p>
                </div>
                <Switch
                  checked={settings.dailyStreakEnabled}
                  onCheckedChange={(checked) => handleSettingChange('dailyStreakEnabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Weekly Reports</Label>
                  <p className="text-xs text-muted-foreground">Comprehensive weekly analytics</p>
                </div>
                <Switch
                  checked={settings.weeklyEnabled}
                  onCheckedChange={(checked) => handleSettingChange('weeklyEnabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Bi-Weekly Reports</Label>
                  <p className="text-xs text-muted-foreground">Every 2 weeks summary</p>
                </div>
                <Switch
                  checked={settings.biWeeklyEnabled}
                  onCheckedChange={(checked) => handleSettingChange('biWeeklyEnabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Monthly Reports</Label>
                  <p className="text-xs text-muted-foreground">Monthly progress overview</p>
                </div>
                <Switch
                  checked={settings.monthlyEnabled}
                  onCheckedChange={(checked) => handleSettingChange('monthlyEnabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Yearly Reports</Label>
                  <p className="text-xs text-muted-foreground">Annual writing achievements</p>
                </div>
                <Switch
                  checked={settings.yearlyEnabled}
                  onCheckedChange={(checked) => handleSettingChange('yearlyEnabled', checked)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Timing Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Timing Preferences
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Customize when notifications are sent
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="endOfDayTime">End of Day Time</Label>
                <Input
                  id="endOfDayTime"
                  type="time"
                  value={settings.endOfDayTime}
                  onChange={(e) => handleSettingChange('endOfDayTime', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="weeklyDay">Weekly Report Day</Label>
                <Select 
                  value={settings.weeklyDay} 
                  onValueChange={(value) => handleSettingChange('weeklyDay', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sunday">Sunday</SelectItem>
                    <SelectItem value="monday">Monday</SelectItem>
                    <SelectItem value="tuesday">Tuesday</SelectItem>
                    <SelectItem value="wednesday">Wednesday</SelectItem>
                    <SelectItem value="thursday">Thursday</SelectItem>
                    <SelectItem value="friday">Friday</SelectItem>
                    <SelectItem value="saturday">Saturday</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="monthlyDay">Monthly Report Day</Label>
                <Input
                  id="monthlyDay"
                  type="number"
                  min="1"
                  max="28"
                  value={settings.monthlyDay}
                  onChange={(e) => handleSettingChange('monthlyDay', parseInt(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Content Preferences
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Choose what information to include in your notifications
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Period Statistics</Label>
                  <p className="text-xs text-muted-foreground">Current period progress</p>
                </div>
                <Switch
                  checked={settings.includePeriodStats}
                  onCheckedChange={(checked) => handleSettingChange('includePeriodStats', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Cumulative Statistics</Label>
                  <p className="text-xs text-muted-foreground">All-time totals and averages</p>
                </div>
                <Switch
                  checked={settings.includeCumulativeStats}
                  onCheckedChange={(checked) => handleSettingChange('includeCumulativeStats', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Goal Progress</Label>
                  <p className="text-xs text-muted-foreground">Writing goal updates</p>
                </div>
                <Switch
                  checked={settings.includeGoalProgress}
                  onCheckedChange={(checked) => handleSettingChange('includeGoalProgress', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Milestone Progress</Label>
                  <p className="text-xs text-muted-foreground">Achievement tracking</p>
                </div>
                <Switch
                  checked={settings.includeMilestoneProgress}
                  onCheckedChange={(checked) => handleSettingChange('includeMilestoneProgress', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Motivational Content</Label>
                  <p className="text-xs text-muted-foreground">Encouragement and tips</p>
                </div>
                <Switch
                  checked={settings.includeMotivationalContent}
                  onCheckedChange={(checked) => handleSettingChange('includeMotivationalContent', checked)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Analytics Detail Level */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Analytics Detail Level
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Choose how detailed your analytics should be
            </p>
          </CardHeader>
          <CardContent>
            <Select 
              value={settings.analyticsDetail} 
              onValueChange={(value) => handleSettingChange('analyticsDetail', value)}
            >
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="basic">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Basic</Badge>
                    <span>Essential metrics only</span>
                  </div>
                </SelectItem>
                <SelectItem value="detailed">
                  <div className="flex items-center gap-2">
                    <Badge variant="default">Detailed</Badge>
                    <span>Comprehensive insights</span>
                  </div>
                </SelectItem>
                <SelectItem value="comprehensive">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Comprehensive</Badge>
                    <span>All available analytics</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Award className="h-4 w-4" />
                <span>All levels include milestone celebrations and achievement tracking</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Target className="h-4 w-4" />
                <span>Detailed and Comprehensive include AI-powered insights and recommendations</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Partner Re-publish Notifications */}
        <Card data-testid="card-partner-publish">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Partner Re-publish Notifications
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Mute or batch the alerts you get when a book is re-published to Amazon KDP, Draft2Digital, or other partners.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Success notices</Label>
                  <p className="text-xs text-muted-foreground">Tell me when a re-publish succeeds</p>
                </div>
                <Switch
                  data-testid="switch-partner-success"
                  checked={settings.partnerPublishSuccessEnabled !== false}
                  onCheckedChange={(checked) => handleSettingChange('partnerPublishSuccessEnabled', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Failure notices</Label>
                  <p className="text-xs text-muted-foreground">Tell me when a re-publish fails (recommended)</p>
                </div>
                <Switch
                  data-testid="switch-partner-failure"
                  checked={settings.partnerPublishFailureEnabled !== false}
                  onCheckedChange={(checked) => handleSettingChange('partnerPublishFailureEnabled', checked)}
                />
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Daily digest</Label>
                  <p className="text-xs text-muted-foreground">Group results into one email and one inbox notice per day</p>
                </div>
                <Switch
                  data-testid="switch-partner-digest"
                  checked={!!settings.partnerPublishDigestEnabled}
                  onCheckedChange={(checked) => handleSettingChange('partnerPublishDigestEnabled', checked)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="partnerPublishDigestTime">
                  Digest delivery time ({settings.partnerPublishDigestTimezone || browserTimezone()})
                </Label>
                <Input
                  data-testid="input-partner-digest-time"
                  id="partnerPublishDigestTime"
                  type="time"
                  disabled={!settings.partnerPublishDigestEnabled}
                  value={settings.partnerPublishDigestTime || '18:00'}
                  onChange={(e) => handleSettingChange('partnerPublishDigestTime', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="partnerPublishDigestTimezone">Time zone</Label>
                <Select
                  value={settings.partnerPublishDigestTimezone || browserTimezone()}
                  onValueChange={(value) => handleSettingChange('partnerPublishDigestTimezone', value)}
                  disabled={!settings.partnerPublishDigestEnabled}
                >
                  <SelectTrigger
                    id="partnerPublishDigestTimezone"
                    data-testid="select-partner-digest-timezone"
                    className="w-full"
                  >
                    <SelectValue placeholder="Select a time zone" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {(() => {
                      const zones = listTimezones();
                      const current = settings.partnerPublishDigestTimezone;
                      // Defensive: if the saved zone isn't in the list (e.g.
                      // older runtime without supportedValuesOf), show it
                      // anyway so the Select stays in sync with state.
                      const all = current && !zones.includes(current)
                        ? [current, ...zones]
                        : zones;
                      return all.map((tz) => (
                        <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                      ));
                    })()}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Detected from your browser: {browserTimezone()}
                </p>
              </div>
            </div>

            {settings.partnerPublishDigestEnabled && (
              <p className="text-xs text-muted-foreground">
                We'll hold success/failure alerts and send one combined notice at the time above, in your selected time zone. Anything queued before you turned digest off is delivered immediately on the next tick.
              </p>
            )}

            <Separator />

            <div className="space-y-3" data-testid="panel-pending-digest">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <Inbox className="h-4 w-4" />
                    Pending digest
                    <Badge variant="secondary" data-testid="badge-pending-count">
                      {pendingItems.length}
                    </Badge>
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Partner publish results waiting for your next scheduled digest. Send the whole batch now, or promote a single item to an instant alert.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid="button-flush-digest"
                  disabled={pendingItems.length === 0 || flushDigestMutation.isPending}
                  onClick={() => flushDigestMutation.mutate()}
                >
                  <Send className="h-4 w-4 mr-2" />
                  {flushDigestMutation.isPending ? 'Sending…' : 'Send now'}
                </Button>
              </div>

              {isPendingLoading ? (
                <div className="space-y-2">
                  {[...Array(2)].map((_, i) => (
                    <div
                      key={i}
                      className="h-16 bg-gray-100 dark:bg-gray-800 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : pendingItems.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">
                  Nothing is queued right now.
                </p>
              ) : (
                <ul className="space-y-2" data-testid="list-pending-digest">
                  {pendingItems.map((item) => {
                    const isPromoting =
                      promoteItemMutation.isPending &&
                      promoteItemMutation.variables === item.id;
                    const outcomeIcon =
                      item.outcome === 'success' ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : item.outcome === 'failure' ? (
                        <XCircle className="h-4 w-4 text-red-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                      );
                    return (
                      <li
                        key={item.id}
                        data-testid={`pending-item-${item.id}`}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-md border bg-card p-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 text-sm font-medium">
                            {outcomeIcon}
                            <span className="truncate">{item.bookTitle}</span>
                            <Badge variant="outline" className="text-xs">
                              {partnerLabel(item.partner)}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {item.message}
                          </p>
                          {item.createdAt && (
                            <p className="text-[11px] text-muted-foreground">
                              Queued {new Date(item.createdAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          data-testid={`button-promote-${item.id}`}
                          disabled={isPromoting || promoteItemMutation.isPending}
                          onClick={() => promoteItemMutation.mutate(item.id)}
                        >
                          <Zap className="h-4 w-4 mr-2" />
                          {isPromoting ? 'Promoting…' : 'Promote to instant alert'}
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Preview</CardTitle>
            <p className="text-sm text-muted-foreground">
              Based on your current settings, you'll receive:
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              {settings.endOfDayEnabled && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-500" />
                  <span>Daily summary at {settings.endOfDayTime}</span>
                </div>
              )}
              {settings.weeklyEnabled && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-green-500" />
                  <span>Weekly report every {settings.weeklyDay}</span>
                </div>
              )}
              {settings.monthlyEnabled && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-purple-500" />
                  <span>Monthly report on day {settings.monthlyDay}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-orange-500" />
                <span>{settings.analyticsDetail} analytics level</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}