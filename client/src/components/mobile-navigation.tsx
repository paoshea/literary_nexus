import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { 
  Home, 
  Book, 
  Search, 
  User, 
  Download,
  Wifi,
  WifiOff,
  ChevronUp,
  ChevronDown,
  Menu,
  X
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface MobileNavigationProps {
  isReadingMode?: boolean;
  onToggleReadingMode?: () => void;
}

export function MobileNavigation({ isReadingMode = false, onToggleReadingMode }: MobileNavigationProps) {
  const { user, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isExpanded, setIsExpanded] = useState(false);
  const [offlineBookCount, setOfflineBookCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  // Get offline book count
  useEffect(() => {
    const getOfflineCount = async () => {
      try {
        const { offlineContentManager } = await import("@/services/offline-content-manager");
        const books = await offlineContentManager.getOfflineBooks();
        setOfflineBookCount(books.length);
      } catch (error) {
        console.error('Failed to get offline book count:', error);
      }
    };

    getOfflineCount();
  }, []);

  const navItems = [
    { 
      icon: Home, 
      label: 'Home', 
      path: '/', 
      active: location === '/' 
    },
    { 
      icon: Book, 
      label: 'Library', 
      path: '/author-books', 
      active: location.startsWith('/author-books') || location.startsWith('/library')
    },
    { 
      icon: Search, 
      label: 'Discover', 
      path: '/search', 
      active: location.startsWith('/search') || location.startsWith('/discover')
    },
    { 
      icon: User, 
      label: 'Profile', 
      path: '/profile', 
      active: location.startsWith('/profile') || location.startsWith('/settings')
    }
  ];

  const quickActions = [
    {
      icon: Download,
      label: 'Offline Books',
      path: '/offline-library',
      badge: offlineBookCount > 0 ? offlineBookCount.toString() : undefined,
      active: location.startsWith('/offline')
    }
  ];

  if (isReadingMode) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t border-border/40">
        <div className="flex items-center justify-center p-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleReadingMode}
            className="flex items-center gap-2"
          >
            <ChevronUp className="w-4 h-4" />
            <span className="text-xs">Show Navigation</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-sm border-t border-border/40">
        {/* Expandable Section */}
        {isExpanded && (
          <div className="border-b border-border/40 p-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Badge variant={isOnline ? "default" : "destructive"} className="text-xs">
                  {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {isOnline ? 'Online' : 'Offline'}
                </Badge>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(false)}
              >
                <ChevronDown className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action) => (
                <Button
                  key={action.path}
                  variant={action.active ? "default" : "ghost"}
                  size="sm"
                  onClick={() => {
                    setLocation(action.path);
                    setIsExpanded(false);
                  }}
                  className="flex items-center justify-start gap-2 h-10"
                >
                  <action.icon className="w-4 h-4" />
                  <span className="text-xs">{action.label}</span>
                  {action.badge && (
                    <Badge variant="secondary" className="text-xs ml-auto">
                      {action.badge}
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Main Navigation */}
        <div className="flex items-center justify-around p-2">
          {navItems.map((item) => (
            <Button
              key={item.path}
              variant={item.active ? "default" : "ghost"}
              size="sm"
              onClick={() => setLocation(item.path)}
              className="flex flex-col items-center gap-1 h-auto py-2 px-3 min-w-0"
            >
              <item.icon className="w-4 h-4" />
              <span className="text-xs truncate">{item.label}</span>
            </Button>
          ))}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex flex-col items-center gap-1 h-auto py-2 px-3"
          >
            <Menu className="w-4 h-4" />
            <span className="text-xs">More</span>
          </Button>
        </div>
      </div>

      {/* Mobile Top Bar for Reading Mode */}
      <div className="fixed top-0 left-0 right-0 z-40 md:hidden bg-background/95 backdrop-blur-sm border-b border-border/40">
        <div className="flex items-center justify-between p-3">
          <div className="flex items-center gap-2">
            <Badge variant={isOnline ? "default" : "destructive"} className="text-xs">
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            </Badge>
            
            {!isOnline && offlineBookCount > 0 && (
              <Badge variant="outline" className="text-xs">
                {offlineBookCount} offline
              </Badge>
            )}
          </div>

          <h1 className="text-sm font-medium truncate max-w-[150px]">
            BookBridge
          </h1>

          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm">
                <Menu className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              
              <div className="mt-6 space-y-4">
                <div className="space-y-2">
                  {navItems.map((item) => (
                    <Button
                      key={item.path}
                      variant={item.active ? "default" : "ghost"}
                      onClick={() => {
                        setLocation(item.path);
                        setIsMenuOpen(false);
                      }}
                      className="w-full justify-start"
                    >
                      <item.icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </Button>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-sm font-medium mb-2">Quick Access</h3>
                  <div className="space-y-2">
                    {quickActions.map((action) => (
                      <Button
                        key={action.path}
                        variant={action.active ? "default" : "ghost"}
                        onClick={() => {
                          setLocation(action.path);
                          setIsMenuOpen(false);
                        }}
                        className="w-full justify-start"
                      >
                        <action.icon className="w-4 h-4 mr-2" />
                        {action.label}
                        {action.badge && (
                          <Badge variant="secondary" className="ml-auto">
                            {action.badge}
                          </Badge>
                        )}
                      </Button>
                    ))}
                  </div>
                </div>

                {isAuthenticated && (
                  <div className="border-t pt-4">
                    <div className="text-sm text-muted-foreground">
                      Signed in as {user?.firstName || user?.email}
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        window.location.href = '/api/logout';
                      }}
                      className="w-full mt-2"
                    >
                      Sign Out
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Spacer for fixed navigation */}
      <div className="h-16 md:hidden" />
    </>
  );
}