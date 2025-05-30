import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  BookOpen,
  Settings,
  Type,
  Palette,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Eye,
  Moon,
  Sun,
  Smartphone,
  Tablet,
  Monitor,
  TouchpadIcon,
  Zap,
  Timer,
  Target
} from "lucide-react";

interface MobileSettings {
  id: number;
  user_id: string;
  font_size: number;
  font_family: string;
  line_height: number;
  theme: string;
  background_color: string;
  text_color: string;
  page_margins: number;
  reading_speed: number;
  auto_scroll: boolean;
  night_mode: boolean;
  voice_reading: boolean;
  gesture_controls: boolean;
  haptic_feedback: boolean;
  reading_goals: any;
  created_at: string;
  updated_at: string;
}

interface GestureConfig {
  id: number;
  gesture_type: string;
  action: string;
  sensitivity: number;
  enabled: boolean;
}

interface ReadingAnalytics {
  total_reading_time: number;
  pages_read: number;
  reading_speed_wpm: number;
  session_count: number;
  favorite_reading_times: string[];
  device_usage: any;
  completion_rate: number;
}

export function MobileReadingExperience() {
  const [activeTab, setActiveTab] = useState("reader");
  const [isReading, setIsReading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages] = useState(45);
  const [isVoiceReading, setIsVoiceReading] = useState(false);
  const readerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch mobile reading settings
  const { data: mobileSettings, isLoading: settingsLoading } = useQuery<MobileSettings>({
    queryKey: ["/api/mobile/settings"],
    retry: false,
  });

  // Fetch gesture configurations
  const { data: gestureConfigs = [], isLoading: gesturesLoading } = useQuery<GestureConfig[]>({
    queryKey: ["/api/mobile/gestures"],
    retry: false,
  });

  // Fetch reading analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery<ReadingAnalytics>({
    queryKey: ["/api/mobile/analytics"],
    retry: false,
  });

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", "/api/mobile/settings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/settings"] });
      toast({ title: "Reading preferences updated" });
    },
    onError: () => {
      toast({ title: "Failed to update preferences", variant: "destructive" });
    },
  });

  // Update gesture configuration
  const updateGesturesMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", "/api/mobile/gestures", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/gestures"] });
      toast({ title: "Gesture settings updated" });
    },
    onError: () => {
      toast({ title: "Failed to update gestures", variant: "destructive" });
    },
  });

  // Touch gesture handlers
  const handleTouchStart = useCallback((e: TouchEvent) => {
    // Handle touch start for gesture recognition
  }, []);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    // Handle touch end for gesture recognition
  }, []);

  // Voice reading controls
  const toggleVoiceReading = () => {
    setIsVoiceReading(!isVoiceReading);
    if (!isVoiceReading) {
      // Start voice synthesis
      toast({ title: "Voice reading started" });
    } else {
      // Stop voice synthesis
      toast({ title: "Voice reading stopped" });
    }
  };

  // Page navigation
  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const previousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Auto-scroll functionality
  useEffect(() => {
    if (mobileSettings && mobileSettings.auto_scroll && isReading) {
      const interval = setInterval(() => {
        // Implement auto-scroll based on reading speed
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [mobileSettings, isReading]);

  const sampleContent = `
    Chapter 1: Introduction to Mobile Reading

    Mobile reading has revolutionized how we consume written content. With the advancement of touch-screen technology and improved display quality, reading on mobile devices has become increasingly popular.

    The key to a great mobile reading experience lies in customization. Users can adjust font sizes, choose preferred color schemes, and configure gesture controls to match their reading preferences.

    Features like voice synthesis, auto-scrolling, and reading analytics help create an immersive and personalized experience that adapts to individual reading habits and preferences.
  `;

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Mobile Reading Experience</h1>
        <p className="text-muted-foreground">
          Optimized reading interface with touch controls and personalized settings.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <Button
          variant={activeTab === "reader" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("reader")}
          className="flex-1"
        >
          <BookOpen className="h-4 w-4 mr-2" />
          Reader
        </Button>
        <Button
          variant={activeTab === "settings" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("settings")}
          className="flex-1"
        >
          <Settings className="h-4 w-4 mr-2" />
          Settings
        </Button>
        <Button
          variant={activeTab === "analytics" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("analytics")}
          className="flex-1"
        >
          <Target className="h-4 w-4 mr-2" />
          Analytics
        </Button>
      </div>

      {/* Reader Tab */}
      {activeTab === "reader" && (
        <div className="space-y-4">
          {/* Reading Controls */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={previousPage}
                    disabled={currentPage === 1}
                  >
                    <SkipBack className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={nextPage}
                    disabled={currentPage === totalPages}
                  >
                    <SkipForward className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleVoiceReading}
                  >
                    {isVoiceReading ? (
                      <>
                        <Pause className="h-4 w-4 mr-1" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-1" />
                        Listen
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsReading(!isReading)}
                  >
                    {isReading ? "Pause Reading" : "Start Reading"}
                  </Button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Reading Progress</span>
                  <span>{Math.round((currentPage / totalPages) * 100)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(currentPage / totalPages) * 100}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reading Area */}
          <Card>
            <CardContent className="p-0">
              <div 
                ref={readerRef}
                className="p-6 min-h-[500px] touch-pan-y"
                style={{
                  fontSize: `${mobileSettings ? mobileSettings.font_size : 16}px`,
                  fontFamily: mobileSettings ? mobileSettings.font_family : 'system-ui',
                  lineHeight: mobileSettings ? mobileSettings.line_height : 1.6,
                  backgroundColor: mobileSettings ? mobileSettings.background_color : '#ffffff',
                  color: mobileSettings ? mobileSettings.text_color : '#000000',
                  padding: `${mobileSettings ? mobileSettings.page_margins : 24}px`,
                }}
              >
                <div className="prose max-w-none">
                  {sampleContent.split('\n').map((line, index) => (
                    <p key={index} className="mb-4">
                      {line.trim()}
                    </p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Touch Gesture Hints */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <TouchpadIcon className="h-4 w-4" />
                Touch Gestures
              </h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Tap</Badge>
                  <span className="text-muted-foreground">Show/hide controls</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Swipe →</Badge>
                  <span className="text-muted-foreground">Next page</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Swipe ←</Badge>
                  <span className="text-muted-foreground">Previous page</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Pinch</Badge>
                  <span className="text-muted-foreground">Zoom text</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === "settings" && (
        <div className="space-y-6">
          {/* Text Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Type className="h-5 w-5" />
                Text Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Font Size</label>
                  <span className="text-sm text-muted-foreground">
                    {mobileSettings ? mobileSettings.font_size : 16}px
                  </span>
                </div>
                <Slider
                  value={[mobileSettings ? mobileSettings.font_size : 16]}
                  onValueChange={([value]) => {
                    updateSettingsMutation.mutate({ font_size: value });
                  }}
                  min={12}
                  max={24}
                  step={1}
                  className="w-full"
                />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium">Font Family</label>
                <Select 
                  value={mobileSettings ? mobileSettings.font_family : 'system-ui'}
                  onValueChange={(value) => {
                    updateSettingsMutation.mutate({ font_family: value });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="system-ui">System Default</SelectItem>
                    <SelectItem value="serif">Serif</SelectItem>
                    <SelectItem value="sans-serif">Sans Serif</SelectItem>
                    <SelectItem value="monospace">Monospace</SelectItem>
                    <SelectItem value="Georgia">Georgia</SelectItem>
                    <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Line Height</label>
                  <span className="text-sm text-muted-foreground">
                    {mobileSettings ? mobileSettings.line_height : 1.6}
                  </span>
                </div>
                <Slider
                  value={[mobileSettings ? mobileSettings.line_height : 1.6]}
                  onValueChange={([value]) => {
                    updateSettingsMutation.mutate({ line_height: value });
                  }}
                  min={1.2}
                  max={2.0}
                  step={0.1}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>

          {/* Theme Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Theme Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <Button 
                  variant={mobileSettings && mobileSettings.theme === "light" ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateSettingsMutation.mutate({ theme: "light" })}
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Light
                </Button>
                <Button 
                  variant={mobileSettings && mobileSettings.theme === "dark" ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateSettingsMutation.mutate({ theme: "dark" })}
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </Button>
                <Button 
                  variant={mobileSettings && mobileSettings.theme === "sepia" ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateSettingsMutation.mutate({ theme: "sepia" })}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Sepia
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Night Mode</label>
                <Switch
                  checked={mobileSettings ? mobileSettings.night_mode : false}
                  onCheckedChange={(checked) => {
                    updateSettingsMutation.mutate({ night_mode: checked });
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Reading Features */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Reading Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">Auto Scroll</label>
                  <p className="text-xs text-muted-foreground">
                    Automatically scroll based on reading speed
                  </p>
                </div>
                <Switch
                  checked={mobileSettings ? mobileSettings.auto_scroll : false}
                  onCheckedChange={(checked) => {
                    updateSettingsMutation.mutate({ auto_scroll: checked });
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">Voice Reading</label>
                  <p className="text-xs text-muted-foreground">
                    Text-to-speech functionality
                  </p>
                </div>
                <Switch
                  checked={mobileSettings ? mobileSettings.voice_reading : false}
                  onCheckedChange={(checked) => {
                    updateSettingsMutation.mutate({ voice_reading: checked });
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">Gesture Controls</label>
                  <p className="text-xs text-muted-foreground">
                    Swipe and tap navigation
                  </p>
                </div>
                <Switch
                  checked={mobileSettings ? mobileSettings.gesture_controls : false}
                  onCheckedChange={(checked) => {
                    updateSettingsMutation.mutate({ gesture_controls: checked });
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">Haptic Feedback</label>
                  <p className="text-xs text-muted-foreground">
                    Vibration on page turns
                  </p>
                </div>
                <Switch
                  checked={mobileSettings ? mobileSettings.haptic_feedback : false}
                  onCheckedChange={(checked) => {
                    updateSettingsMutation.mutate({ haptic_feedback: checked });
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          {analyticsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                    <div className="h-8 bg-muted rounded w-3/4"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Reading Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                        <Timer className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Reading Time</p>
                        <p className="text-2xl font-bold">
                          {Math.round((analytics ? analytics.total_reading_time : 0) / 60)}h
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                        <BookOpen className="h-6 w-6 text-green-600 dark:text-green-300" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Pages Read</p>
                        <p className="text-2xl font-bold">{analytics ? analytics.pages_read : 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                        <Zap className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Reading Speed</p>
                        <p className="text-2xl font-bold">
                          {analytics ? analytics.reading_speed_wpm : 0} <span className="text-sm">WPM</span>
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                        <Target className="h-6 w-6 text-orange-600 dark:text-orange-300" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Completion Rate</p>
                        <p className="text-2xl font-bold">
                          {Math.round((analytics ? analytics.completion_rate : 0) * 100)}%
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Device Usage */}
              <Card>
                <CardHeader>
                  <CardTitle>Device Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Smartphone className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                      <p className="font-medium">Mobile</p>
                      <p className="text-sm text-muted-foreground">
                        {analytics && analytics.device_usage ? analytics.device_usage.mobile : 0}%
                      </p>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Tablet className="h-8 w-8 mx-auto mb-2 text-green-600" />
                      <p className="font-medium">Tablet</p>
                      <p className="text-sm text-muted-foreground">
                        {analytics && analytics.device_usage ? analytics.device_usage.tablet : 0}%
                      </p>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <Monitor className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                      <p className="font-medium">Desktop</p>
                      <p className="text-sm text-muted-foreground">
                        {analytics && analytics.device_usage ? analytics.device_usage.desktop : 0}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Reading Sessions */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div>
                          <p className="font-medium">Reading Session {i + 1}</p>
                          <p className="text-sm text-muted-foreground">
                            {15 + i * 5} minutes • {20 + i * 3} pages
                          </p>
                        </div>
                        <Badge variant="outline">
                          {i < 2 ? "Today" : i < 4 ? "Yesterday" : "This week"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}