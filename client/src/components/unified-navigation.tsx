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
  BarChart3,
  Trophy,
  Camera,
  GitBranch,
  Edit3,
  Library,
  Store
} from "lucide-react";
import { NotificationCenter } from "./notification-center";
import { SearchTrigger } from "./search-trigger";

export function UnifiedNavigation() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  // Consistent navigation items following the refined 5-section structure
  const navSections = [
    {
      id: "dashboard",
      label: "Dashboard & Settings",
      icon: LayoutDashboard,
      items: [
        { href: "/", label: "Dashboard", icon: Home },
        { href: "/notifications", label: "Notifications", icon: Bell },
        { href: "/search", label: "Search", icon: Search },
        { href: "/settings", label: "Settings", icon: Settings },
        { href: "/profile", label: "Profile & Preferences", icon: UserIcon }
      ]
    },
    {
      id: "create",
      label: "Create",
      icon: Edit3,
      items: [
        { href: "/book-generation", label: "AI Book Generation", icon: Bot },
        { href: "/create-book", label: "Manual Writing", icon: FileText },
        { href: "/ai-assistant", label: "AI Writing Assistant", icon: Bot },
        { href: "/content-management", label: "Content Management", icon: LayoutDashboard },
        { href: "/writing-timer", label: "Writing Timer", icon: Calendar },
        { href: "/collaboration", label: "Real-Time Collaboration", icon: GitBranch }
      ]
    },
    {
      id: "library",
      label: "Library",
      icon: Library,
      items: [
        { href: "/books?tab=reading", label: "Currently Reading", icon: BookOpen },
        { href: "/books", label: "Enhanced Reading Experience", icon: BookOpen },
        { href: "/books?tab=drafts", label: "Drafts & Works in Progress", icon: FileText },
        { href: "/writing-productivity", label: "Reading Analytics", icon: BarChart3 }
      ]
    },
    {
      id: "marketplace",
      label: "Marketplace", 
      icon: Store,
      items: [
        { href: "/self-publishing", label: "Self-Publishing Tools", icon: FileText },
        { href: "/publishing-dashboard", label: "Publishing Dashboard", icon: LayoutDashboard },
        { href: "/marketplace", label: "Discover Books", icon: Search },
        { href: "/analytics", label: "Sales Analytics", icon: BarChart3 },
        { href: "/photo-books", label: "Photo Books", icon: Camera }
      ]
    },
    {
      id: "community",
      label: "Community",
      icon: Users,
      items: [
        { href: "/book-collaboration", label: "Multi-Author Books", icon: Users },
        { href: "/chapter-collaboration", label: "Chapter Collaboration", icon: GitBranch },
        { href: "/reader-author-interaction", label: "Reader–Author Interaction", icon: MessageSquare },
        { href: "/collaboration-sessions", label: "Live Sessions", icon: Calendar },
        { href: "/community-forum", label: "Forums & Discussions", icon: MessageSquare },
        { href: "/messages", label: "Messages", icon: MessageSquare },
        { href: "/achievements", label: "Achievements", icon: Trophy }
      ]
    }
  ];

  // Create a flat list of navigation items
  const navItems = navSections.flatMap(section => 
    section.items.map(item => ({
      ...item,
      active: location === item.href || location.startsWith(item.href + "?") || 
              (item.href === "/" && location === "/"),
      badge: item.href === "/notifications" ? totalUnread : undefined
    }))
  );

  return (
    <div>
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-80 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col bg-white border-r border-gray-200">
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <div className="flex flex-shrink-0 items-center px-4">
              <Link href="/">
                <div className="flex items-center">
                  <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
                  <span className="text-xl font-bold text-gray-900">Bridging Books</span>
                </div>
              </Link>
            </div>
            <nav className="mt-8 flex-1 space-y-1 px-4">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={item.active ? "default" : "ghost"}
                    className="w-full justify-start h-10"
                  >
                    <item.icon className="w-5 h-5 mr-3" />
                    {item.label}
                    {item.badge && item.badge > 0 && (
                      <Badge className="ml-auto bg-red-500 text-white">
                        {item.badge}
                      </Badge>
                    )}
                  </Button>
                </Link>
              ))}
            </nav>
          </div>

          {/* User Profile */}
          <div className="flex-shrink-0 p-4 border-t border-gray-200">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start p-2">
                  <Avatar className="w-8 h-8 mr-3">
                    <AvatarImage src={user.profileImageUrl || undefined} alt={user.email || "User"} />
                    <AvatarFallback>{user.email?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium">{user.email}</div>
                    <div className="text-xs text-gray-500">{user.platformRole || 'Member'}</div>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <UserIcon className="w-4 h-4 mr-2" />
                    Profile Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings className="w-4 h-4 mr-2" />
                    Preferences
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden">
        {/* Mobile Header */}
        <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14 bg-white border-b border-gray-200">
          <Link href="/" className="flex items-center">
            <BookOpen className="w-6 h-6 text-blue-600 mr-2" />
            <span className="text-lg font-bold text-gray-900">Bridging Books</span>
          </Link>
          
          <div className="flex items-center space-x-2">
            <SearchTrigger />
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="w-4 h-4" />
              {totalUnread > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 text-xs bg-red-500">
                  {totalUnread}
                </Badge>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 bg-white flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <span className="text-lg font-bold">Navigation</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                  <Button
                    variant={item.active ? "default" : "ghost"}
                    className="w-full justify-start h-12"
                  >
                    <item.icon className="w-5 h-5 mr-3" />
                    {item.label}
                    {item.badge && item.badge > 0 && (
                      <Badge className="ml-auto bg-red-500 text-white">
                        {item.badge}
                      </Badge>
                    )}
                  </Button>
                </Link>
              ))}
              
              {/* Mobile User Profile */}
              <div className="mt-8 pt-4 border-t border-gray-200">
                <div className="flex items-center p-3 bg-gray-50 rounded-lg mb-2">
                  <Avatar className="w-8 h-8 mr-3">
                    <AvatarImage src={user.profileImageUrl || undefined} alt={user.email || "User"} />
                    <AvatarFallback>{user.email?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-sm font-medium">{user.email}</div>
                    <div className="text-xs text-gray-500">{user.platformRole || 'Member'}</div>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                      <UserIcon className="w-4 h-4 mr-2" />
                      Profile Settings
                    </Button>
                  </Link>
                  <Link href="/settings" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                      <Settings className="w-4 h-4 mr-2" />
                      Preferences
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}