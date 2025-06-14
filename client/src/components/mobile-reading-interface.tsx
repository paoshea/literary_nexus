import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  ChevronLeft, 
  ChevronRight, 
  Settings, 
  Bookmark, 
  Sun, 
  Moon, 
  Type, 
  Palette,
  Download,
  Wifi,
  WifiOff,
  Menu,
  X,
  MoreVertical
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ReadingSettings {
  fontSize: number;
  fontFamily: string;
  theme: 'light' | 'dark' | 'sepia';
  lineHeight: number;
  textAlign: 'left' | 'center' | 'justify';
  brightness: number;
}

interface MobileReadingInterfaceProps {
  bookId: string;
  bookTitle: string;
  chapters: Array<{
    id: string;
    title: string;
    content: string;
    wordCount: number;
  }>;
  currentChapter: number;
  onChapterChange: (chapter: number) => void;
  isOfflineAvailable?: boolean;
  onDownloadOffline?: () => void;
}

export function MobileReadingInterface({
  bookId,
  bookTitle,
  chapters,
  currentChapter,
  onChapterChange,
  isOfflineAvailable = false,
  onDownloadOffline
}: MobileReadingInterfaceProps) {
  const { toast } = useToast();
  const [settings, setSettings] = useState<ReadingSettings>({
    fontSize: 16,
    fontFamily: 'serif',
    theme: 'light',
    lineHeight: 1.6,
    textAlign: 'left',
    brightness: 100
  });
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [showUI, setShowUI] = useState(true);
  const [lastTapTime, setLastTapTime] = useState(0);
  
  const contentRef = useRef<HTMLDivElement>(null);
  const hideUITimeoutRef = useRef<NodeJS.Timeout>();

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem(`reading-settings-${bookId}`);
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
    
    const savedBookmarks = localStorage.getItem(`bookmarks-${bookId}`);
    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }
  }, [bookId]);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem(`reading-settings-${bookId}`, JSON.stringify(settings));
  }, [settings, bookId]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Calculate reading progress
  useEffect(() => {
    const updateProgress = () => {
      if (contentRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
        const progress = (scrollTop / (scrollHeight - clientHeight)) * 100;
        setReadingProgress(Math.min(progress, 100));
      }
    };

    const contentElement = contentRef.current;
    if (contentElement) {
      contentElement.addEventListener('scroll', updateProgress);
      return () => contentElement.removeEventListener('scroll', updateProgress);
    }
  }, [currentChapter]);

  // Auto-hide UI on mobile
  const resetHideUITimeout = useCallback(() => {
    if (hideUITimeoutRef.current) {
      clearTimeout(hideUITimeoutRef.current);
    }
    hideUITimeoutRef.current = setTimeout(() => {
      setShowUI(false);
    }, 3000);
  }, []);

  useEffect(() => {
    resetHideUITimeout();
    return () => {
      if (hideUITimeoutRef.current) {
        clearTimeout(hideUITimeoutRef.current);
      }
    };
  }, [resetHideUITimeout]);

  const handleContentTap = (e: React.MouseEvent) => {
    const now = Date.now();
    const timeSinceLastTap = now - lastTapTime;
    
    if (timeSinceLastTap < 300) {
      // Double tap - toggle bookmark
      const isBookmarked = bookmarks.includes(currentChapter);
      const newBookmarks = isBookmarked 
        ? bookmarks.filter(b => b !== currentChapter)
        : [...bookmarks, currentChapter];
      
      setBookmarks(newBookmarks);
      localStorage.setItem(`bookmarks-${bookId}`, JSON.stringify(newBookmarks));
      
      toast({
        title: isBookmarked ? "Bookmark removed" : "Bookmark added",
        description: `Chapter ${currentChapter + 1}`,
      });
    } else {
      // Single tap - toggle UI
      setShowUI(!showUI);
      if (!showUI) {
        resetHideUITimeout();
      }
    }
    
    setLastTapTime(now);
  };

  const nextChapter = () => {
    if (currentChapter < chapters.length - 1) {
      onChapterChange(currentChapter + 1);
      if (contentRef.current) {
        contentRef.current.scrollTop = 0;
      }
    }
  };

  const previousChapter = () => {
    if (currentChapter > 0) {
      onChapterChange(currentChapter - 1);
      if (contentRef.current) {
        contentRef.current.scrollTop = 0;
      }
    }
  };

  const updateSettings = (key: keyof ReadingSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const getThemeStyles = () => {
    const base = {
      fontSize: `${settings.fontSize}px`,
      fontFamily: settings.fontFamily === 'serif' ? 'Georgia, serif' : 
                  settings.fontFamily === 'sans' ? 'Arial, sans-serif' : 
                  'Courier New, monospace',
      lineHeight: settings.lineHeight,
      textAlign: settings.textAlign as any,
      filter: `brightness(${settings.brightness}%)`
    };

    switch (settings.theme) {
      case 'dark':
        return {
          ...base,
          backgroundColor: '#1a1a1a',
          color: '#e0e0e0'
        };
      case 'sepia':
        return {
          ...base,
          backgroundColor: '#f4f1e8',
          color: '#5c4b37'
        };
      default:
        return {
          ...base,
          backgroundColor: '#ffffff',
          color: '#000000'
        };
    }
  };

  const currentChapterData = chapters[currentChapter];

  return (
    <div className="h-screen flex flex-col bg-background relative overflow-hidden">
      {/* Status Bar */}
      <div className={`absolute top-0 left-0 right-0 z-50 transition-transform duration-300 ${
        showUI ? 'translate-y-0' : '-translate-y-full'
      }`}>
        <div className="bg-background/95 backdrop-blur-sm border-b px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={isOnline ? "default" : "destructive"} className="text-xs">
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            </Badge>
            {!isOfflineAvailable && onDownloadOffline && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDownloadOffline}
                className="text-xs"
              >
                <Download className="w-3 h-3 mr-1" />
                Download
              </Button>
            )}
          </div>
          
          <div className="text-sm font-medium truncate max-w-[150px]">
            {bookTitle}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setIsSettingsOpen(true)}>
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsMenuOpen(true)}>
                <Menu className="w-4 h-4 mr-2" />
                Chapters
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Progress Bar */}
        <div className="h-1 bg-muted">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${readingProgress}%` }}
          />
        </div>
      </div>

      {/* Reading Content */}
      <div 
        ref={contentRef}
        className="flex-1 overflow-y-auto px-4 py-8 pt-16 pb-20"
        style={getThemeStyles()}
        onClick={handleContentTap}
      >
        <div className="max-w-none mx-auto">
          <h1 className="text-2xl font-bold mb-6 text-center">
            {currentChapterData?.title}
          </h1>
          
          <div 
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ 
              __html: currentChapterData?.content?.replace(/\n/g, '<br />') || '' 
            }}
          />
        </div>
      </div>

      {/* Navigation Controls */}
      <div className={`absolute bottom-0 left-0 right-0 z-50 transition-transform duration-300 ${
        showUI ? 'translate-y-0' : 'translate-y-full'
      }`}>
        <div className="bg-background/95 backdrop-blur-sm border-t px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={previousChapter}
              disabled={currentChapter === 0}
              className="flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {currentChapter + 1} of {chapters.length}
              </span>
              {bookmarks.includes(currentChapter) && (
                <Bookmark className="w-4 h-4 text-yellow-500 fill-current" />
              )}
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={nextChapter}
              disabled={currentChapter === chapters.length - 1}
              className="flex items-center gap-1"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Chapter Menu */}
      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetContent side="left" className="w-80">
          <SheetHeader>
            <SheetTitle>Chapters</SheetTitle>
            <SheetDescription>
              Navigate through {bookTitle}
            </SheetDescription>
          </SheetHeader>
          
          <div className="mt-6 space-y-2 max-h-[60vh] overflow-y-auto">
            {chapters.map((chapter, index) => (
              <Card 
                key={chapter.id} 
                className={`cursor-pointer transition-colors ${
                  index === currentChapter ? 'bg-primary/10 border-primary' : 'hover:bg-muted'
                }`}
                onClick={() => {
                  onChapterChange(index);
                  setIsMenuOpen(false);
                }}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-sm">{chapter.title}</h4>
                      <p className="text-xs text-muted-foreground">
                        {chapter.wordCount} words
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge variant="outline" className="text-xs">
                        {index + 1}
                      </Badge>
                      {bookmarks.includes(index) && (
                        <Bookmark className="w-3 h-3 text-yellow-500 fill-current" />
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      {/* Reading Settings */}
      <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <SheetContent side="right" className="w-80">
          <SheetHeader>
            <SheetTitle>Reading Settings</SheetTitle>
            <SheetDescription>
              Customize your reading experience
            </SheetDescription>
          </SheetHeader>
          
          <div className="mt-6 space-y-6">
            {/* Font Size */}
            <div>
              <label className="text-sm font-medium mb-2 block">Font Size</label>
              <Slider
                value={[settings.fontSize]}
                onValueChange={([value]) => updateSettings('fontSize', value)}
                min={12}
                max={24}
                step={1}
                className="mb-2"
              />
              <div className="text-xs text-muted-foreground text-center">
                {settings.fontSize}px
              </div>
            </div>

            {/* Font Family */}
            <div>
              <label className="text-sm font-medium mb-2 block">Font Family</label>
              <div className="grid grid-cols-3 gap-2">
                {['serif', 'sans', 'mono'].map((font) => (
                  <Button
                    key={font}
                    variant={settings.fontFamily === font ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSettings('fontFamily', font)}
                    className="text-xs"
                  >
                    {font === 'serif' ? 'Aa' : font === 'sans' ? 'Aa' : 'Aa'}
                  </Button>
                ))}
              </div>
            </div>

            {/* Theme */}
            <div>
              <label className="text-sm font-medium mb-2 block">Theme</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'light', icon: Sun, label: 'Light' },
                  { key: 'dark', icon: Moon, label: 'Dark' },
                  { key: 'sepia', icon: Palette, label: 'Sepia' }
                ].map(({ key, icon: Icon, label }) => (
                  <Button
                    key={key}
                    variant={settings.theme === key ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSettings('theme', key)}
                    className="flex flex-col gap-1 h-auto py-3"
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs">{label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Line Height */}
            <div>
              <label className="text-sm font-medium mb-2 block">Line Height</label>
              <Slider
                value={[settings.lineHeight]}
                onValueChange={([value]) => updateSettings('lineHeight', value)}
                min={1.2}
                max={2.0}
                step={0.1}
                className="mb-2"
              />
              <div className="text-xs text-muted-foreground text-center">
                {settings.lineHeight.toFixed(1)}
              </div>
            </div>

            {/* Text Alignment */}
            <div>
              <label className="text-sm font-medium mb-2 block">Text Alignment</label>
              <div className="grid grid-cols-3 gap-2">
                {['left', 'center', 'justify'].map((align) => (
                  <Button
                    key={align}
                    variant={settings.textAlign === align ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSettings('textAlign', align)}
                    className="text-xs capitalize"
                  >
                    {align}
                  </Button>
                ))}
              </div>
            </div>

            {/* Brightness */}
            <div>
              <label className="text-sm font-medium mb-2 block">Brightness</label>
              <Slider
                value={[settings.brightness]}
                onValueChange={([value]) => updateSettings('brightness', value)}
                min={50}
                max={150}
                step={5}
                className="mb-2"
              />
              <div className="text-xs text-muted-foreground text-center">
                {settings.brightness}%
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}