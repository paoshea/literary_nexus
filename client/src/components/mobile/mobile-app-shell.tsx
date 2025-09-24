import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Home, 
  Book, 
  Users, 
  Search, 
  Bell, 
  Menu, 
  User,
  TrendingUp,
  Heart,
  MessageCircle,
  Settings,
  Download,
  Wifi,
  WifiOff,
  Battery,
  RefreshCw,
  Sparkles,
  Target,
  CreditCard,
  BarChart3,
  Zap,
  Archive
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';

interface MobileAppShellProps {
  children: React.ReactNode;
}

export function MobileAppShell({ children }: MobileAppShellProps) {
  const [location, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  // Network status monitoring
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

  // PWA install prompt handling
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
      setShowInstallBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Notifications count
  const { data: notificationCount } = useQuery({
    queryKey: ['/api/notifications/unread-count'],
    enabled: isAuthenticated,
    refetchInterval: 30000
  });

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    
    const result = await installPrompt.prompt();
    if (result.outcome === 'accepted') {
      setShowInstallBanner(false);
      setInstallPrompt(null);
    }
  };

  const navigationItems = [
    { path: '/', icon: Home, label: 'Home', requiresAuth: false },
    { path: '/dashboard', icon: TrendingUp, label: 'Dashboard', requiresAuth: true },
    { path: '/live-sessions', icon: MessageCircle, label: 'Live Q&A', requiresAuth: true },
    { path: '/author-books', icon: Book, label: 'Books', requiresAuth: true },
    { path: '/repository', icon: Archive, label: 'Repository', requiresAuth: true },
    { path: '/community', icon: Users, label: 'Community', requiresAuth: true },
  ];

  const getActiveNavItem = () => {
    return navigationItems.find(item => 
      item.path === location || location.startsWith(item.path + '/')
    );
  };

  const activeItem = getActiveNavItem();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Install App Banner */}
      {showInstallBanner && (
        <div className="bg-primary text-primary-foreground p-3 text-center relative">
          <div className="flex items-center justify-between max-w-sm mx-auto">
            <div className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span className="text-sm font-medium">Install BookBridge App</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={handleInstallApp}
                className="h-7 px-3 text-xs"
              >
                Install
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowInstallBanner(false)}
                className="h-7 px-2 text-xs text-primary-foreground hover:text-primary-foreground"
              >
                ×
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="flex h-14 items-center px-4">
          <div className="flex items-center space-x-2 flex-1">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="px-2">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] p-0">
                <MobileSidebar navigate={navigate} user={user} />
              </SheetContent>
            </Sheet>
            
            <div className="flex items-center space-x-2">
              <h1 className="font-semibold text-lg">
                {activeItem?.label || 'BookBridge'}
              </h1>
              {!isOnline && (
                <Badge variant="secondary" className="h-5 px-2">
                  <WifiOff className="h-3 w-3 mr-1" />
                  Offline
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isAuthenticated && (
              <Button
                variant="ghost"
                size="sm"
                className="relative px-2"
                onClick={() => navigate('/notifications')}
              >
                <Bell className="h-5 w-5" />
                {(() => {
                  const count = notificationCount && typeof notificationCount === 'object' && 'count' in notificationCount 
                    ? (notificationCount as any).count : 0;
                  
                  return count > 0 ? (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {count > 99 ? '99+' : count}
                    </Badge>
                  ) : null;
                })()}
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              className="px-2"
              onClick={() => navigate(isAuthenticated ? '/profile' : '/auth/login')}
            >
              <User className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="sticky bottom-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t">
        <div className="flex items-center justify-around py-2 px-4">
          {navigationItems
            .filter(item => !item.requiresAuth || isAuthenticated)
            .map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path || location.startsWith(item.path + '/');
              
              return (
                <Button
                  key={item.path}
                  variant="ghost"
                  size="sm"
                  className={`flex-1 flex flex-col items-center space-y-1 py-2 px-1 h-auto ${
                    isActive ? 'text-primary' : 'text-muted-foreground'
                  }`}
                  onClick={() => navigate(item.path)}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : ''}`} />
                  <span className="text-xs font-medium">{item.label}</span>
                </Button>
              );
            })}
        </div>
      </nav>
    </div>
  );
}

function MobileSidebar({ navigate, user }: { navigate: (path: string) => void; user: any }) {
  const userTier = user?.subscriptionTier || 'free';
  const isPublisher = userTier === 'publisher' || userTier === 'platform_owner';
  
  const sidebarItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/dashboard', icon: TrendingUp, label: 'Dashboard' },
    { path: '/books', icon: Book, label: 'My Books' },
    { path: '/bullet-journal', icon: Target, label: 'Bullet Journal' },
    { path: '/connect', icon: MessageCircle, label: 'Connect' },
    { path: '/tag-recommendations', icon: Sparkles, label: 'Tag Discovery' },
    { path: '/analytics', icon: TrendingUp, label: 'Analytics' },
    { path: '/repository', icon: Archive, label: 'Repository' },
    { path: '/community', icon: Users, label: 'Community' },
    { path: '/messages', icon: MessageCircle, label: 'Messages' },
    { path: '/favorites', icon: Heart, label: 'Favorites' },
    { path: '/subscription-management', icon: CreditCard, label: 'Billing & Subscription' },
    ...(isPublisher ? [{ path: '/payment-analytics', icon: BarChart3, label: 'Payment Analytics' }] : []),
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Profile Section */}
      {user && (
        <div className="p-4 border-b bg-muted/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user.email}</p>
              <p className="text-sm text-muted-foreground">
                {user.membershipTier || 'Free'} Member
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Items */}
      <ScrollArea className="flex-1 px-2 py-4">
        <div className="space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.path}
                variant="ghost"
                className="w-full justify-start"
                onClick={() => navigate(item.path)}
              >
                <Icon className="h-4 w-4 mr-3" />
                {item.label}
              </Button>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer Actions */}
      <div className="p-4 border-t">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Network Status</span>
            <div className="flex items-center space-x-1">
              {navigator.onLine ? (
                <>
                  <Wifi className="h-3 w-3 text-green-500" />
                  <span className="text-green-500">Online</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 text-red-500" />
                  <span className="text-red-500">Offline</span>
                </>
              )}
            </div>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="h-3 w-3 mr-2" />
            Refresh App
          </Button>
        </div>
      </div>
    </div>
  );
}