import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BookOpen,
  Home,
  Search,
  MessageSquare,
  Calendar,
  Bell,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  User as UserIcon,
  Settings,
  Users,
  Crown,
  Bot,
  FileText,
  Timer,
  BarChart3,
  PenTool,
  Trophy,
  ShoppingCart,
  Camera,
  GitBranch,
  UserPlus,
  Edit3,
  Library,
  Store,
  ChevronDown
} from "lucide-react";
import { NotificationCenter } from "./notification-center";
import { SearchTrigger } from "./search-trigger";

export function UnifiedNavigation() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // Get unread notification count
  const { data: unreadCount } = useQuery({
    queryKey: ['/api/notifications/unread-count'],
    enabled: isAuthenticated,
  });
  const totalUnread = (unreadCount as any)?.count || 0;

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const navItems = [
    {
      href: "/",
      label: "Home",
      icon: Home,
      active: location === "/"
    },
    // Books section - Enhanced Reading Experience for all users
    {
      href: "/books",
      label: "Books",
      icon: BookOpen,
      active: location.startsWith("/books") || location.includes("/read")
    },
    // Writing section (Top)
    {
      href: "/create-book",
      label: "Writing",
      icon: FileText,
      active: location === "/create-book"
    },
    {
      href: "/writing-timer",
      label: "Writing Timer",
      icon: Timer,
      active: location === "/writing-timer"
    },
    // AI section
    {
      href: "/ai-assistant",
      label: "AI Assistant",
      icon: Bot,
      active: location === "/ai-assistant" || location === "/ai-editing" || location === "/ai-writing"
    },
    {
      href: "/content-management",
      label: "Content Management",
      icon: FileText,
      active: location === "/content-management"
    },
    {
      href: "/writing-productivity",
      label: "Productivity",
      icon: BarChart3,
      active: location === "/writing-productivity"
    },
    {
      href: "/achievements",
      label: "Achievements",
      icon: Trophy,
      active: location === "/achievements"
    },
    // Collaboration section
    {
      href: "/collaboration",
      label: "Collaboration",
      icon: GitBranch,
      active: location === "/collaboration" || location === "/book-collaboration" || location === "/chapter-collaboration" || location === "/collaboration-sessions"
    },
    {
      href: "/book-collaboration",
      label: "Multi-Author Books",
      icon: UserPlus,
      active: location === "/book-collaboration"
    },
    // Publishing section (Bottom)
    {
      href: "/self-publishing",
      label: "Publishing",
      icon: BookOpen,
      active: location === "/self-publishing"
    },
    {
      href: "/marketplace",
      label: "Marketplace",
      icon: ShoppingCart,
      active: location === "/marketplace"
    },
    {
      href: "/analytics",
      label: "Analytics",
      icon: BarChart3,
      active: location === "/analytics"
    },
    {
      href: "/photo-books",
      label: "Photo Books",
      icon: Camera,
      active: location === "/photo-books"
    },
    {
      href: "/messages",
      label: "Messages",
      icon: MessageSquare,
      active: location === "/messages"
    },
    {
      href: "/sessions",
      label: "Sessions",
      icon: Calendar,
      active: location === "/sessions"
    },
    {
      href: "/community-forum",
      label: "Community Forum",
      icon: Users,
      active: location === "/community-forum"
    },
    {
      href: "/notifications",
      label: "Notifications",
      icon: Bell,
      active: location === "/notifications",
      badge: totalUnread
    },
    {
      href: "/search",
      label: "Search",
      icon: Search,
      active: location === "/search"
    },
    {
      href: "/settings",
      label: "Settings",
      icon: Settings,
      active: location === "/settings"
    }
  ];

  return (
    <>
      {/* Main Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center space-x-2 cursor-pointer">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <BookOpen className="text-white text-lg" />
                </div>
                <span className="font-serif text-xl font-semibold text-gray-900 dark:text-gray-100">
                  BookBridge
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              {navItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer relative ${
                      item.active 
                        ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                        : "text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}>
                      <IconComponent className="h-4 w-4" />
                      <span>{item.label}</span>
                      {item.badge && item.badge > 0 && (
                        <Badge 
                          variant="destructive" 
                          className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                        >
                          {item.badge > 99 ? '99+' : item.badge}
                        </Badge>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Desktop Search */}
            <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
              <SearchTrigger />
            </div>

            {/* Right side - User Actions */}
            <div className="flex items-center space-x-4">
              {/* Notifications - Hidden on mobile */}
              <div className="hidden md:block">
                <NotificationCenter />
              </div>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>

              {/* Desktop User Menu */}
              <div className="hidden md:block">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user?.profileImageUrl || ""} alt={user?.firstName || ""} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                          {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {user?.firstName} {user?.lastName}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.email}
                        </p>
                        {user?.isAuthor && (
                          <div className="flex items-center space-x-1 mt-1">
                            <Crown className="w-3 h-3 text-amber-500" />
                            <span className="text-xs text-amber-600 font-medium">Author</span>
                          </div>
                        )}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile">
                        <UserIcon className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/community">
                        <Users className="mr-2 h-4 w-4" />
                        <span>Community Forum</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 dark:border-gray-800 py-4 max-h-[80vh] overflow-y-auto">
              <div className="space-y-2">
                {/* Mobile Search */}
                <div className="px-2 pb-3 border-b border-gray-200 dark:border-gray-800 mb-3">
                  <SearchTrigger />
                </div>
                
                {/* Mobile Navigation Items */}
                {navItems.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <Link key={item.href} href={item.href}>
                      <div 
                        className={`flex items-center space-x-3 px-4 py-3 rounded-md text-base font-medium transition-colors cursor-pointer relative ${
                          item.active 
                            ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                            : "text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                        }`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <IconComponent className="h-5 w-5" />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && item.badge > 0 && (
                          <Badge 
                            variant="destructive" 
                            className="h-5 w-5 flex items-center justify-center p-0 text-xs"
                          >
                            {item.badge > 99 ? '99+' : item.badge}
                          </Badge>
                        )}
                      </div>
                    </Link>
                  );
                })}
                
                {/* User Profile Section in Mobile */}
                {user && (
                  <div className="px-4 pt-4 border-t border-gray-200 dark:border-gray-800 mt-4">
                    <div className="flex items-center space-x-3 mb-4">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user?.profileImageUrl || ""} alt={user?.firstName || ""} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                          {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                          {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : 'User'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                        {user.isAuthor && (
                          <div className="flex items-center space-x-1 mt-1">
                            <Crown className="w-3 h-3 text-amber-500" />
                            <span className="text-xs text-amber-600 font-medium">Author</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Mobile User Menu Items */}
                    <div className="space-y-1 mb-4">
                      <Link href="/dashboard">
                        <div className="flex items-center space-x-3 px-4 py-3 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md transition-colors cursor-pointer" onClick={() => setIsMobileMenuOpen(false)}>
                          <LayoutDashboard className="h-5 w-5" />
                          <span>Dashboard</span>
                        </div>
                      </Link>
                      <Link href="/profile">
                        <div className="flex items-center space-x-3 px-4 py-3 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md transition-colors cursor-pointer" onClick={() => setIsMobileMenuOpen(false)}>
                          <UserIcon className="h-5 w-5" />
                          <span>Profile</span>
                        </div>
                      </Link>
                    </div>
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-3 w-full px-4 py-3 text-left text-base font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                    >
                      <LogOut className="h-5 w-5" />
                      <span>Log out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}