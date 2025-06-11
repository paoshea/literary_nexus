import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { NotificationBell, NotificationToast } from "@/components/notification-center";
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Edit3,
  Library,
  Store,
  Users,
  Home,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  Settings,
  User as UserIcon,
  ChevronDown,
  ChevronRight,
  Bot,
  FileText,
  LayoutDashboard,
  GitBranch,
  BookOpen,
  BarChart3,
  ShoppingCart,
  Camera,
  MessageSquare,
  Calendar,
  Trophy,
  Eye,
  Target,
  TrendingUp,
  DollarSign,
  Share2,
  Share,
  Quote,

} from "lucide-react";
import { SearchTrigger } from "./search-trigger";
import { ThemeToggle } from "./theme-toggle";

export function ImprovedNavigation() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Debug logging
  console.log('🍔 Mobile menu state:', isMobileMenuOpen);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState<string | null>(null);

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

  // Optimized navigation following natural user progression
  const primarySections = [
    {
      id: "dashboard",
      label: "Dashboard & Settings",
      icon: LayoutDashboard,
      description: "Overview, notifications, profile, and search",
      active: location === "/" || location.includes("/notifications") || location.includes("/search") || location.includes("/settings") || location.includes("/profile"),
      subItems: [
        { href: "/", label: "Dashboard", icon: Home, description: "Main dashboard overview" },
        { href: "/notifications", label: "Notifications", icon: Bell, description: "View all notifications" },
        { href: "/search", label: "Search", icon: Search, description: "Global search functionality" },
        { href: "/settings", label: "Settings", icon: Settings, description: "Account and preferences" },
        { href: "/profile", label: "Profile & Preferences", icon: UserIcon, description: "Personal settings and profile" }
      ]
    },
    {
      id: "create",
      label: "Create",
      icon: Edit3,
      description: "Write and manage your books",
      active: location.includes("/create") || location.includes("/write") || location.includes("/ai-") || location.includes("/content-management") || location.includes("/book-generation") || location.includes("/writing-timer"),
      subItems: [
        { href: "/book-generation", label: "AI Book Generation", icon: Bot, description: "Generate complete books with AI" },
        { href: "/create-book", label: "Manual Writing", icon: FileText, description: "Traditional writing interface" },
        { href: "/collaborative-quote-book", label: "Collaborative Quote Book", icon: MessageSquare, description: "Create shared collections of meaningful quotes" },
        { href: "/ai-assistant", label: "AI Writing Assistant", icon: Bot, description: "AI-powered writing help" },
        { href: "/content-management", label: "Content Management", icon: LayoutDashboard, description: "Organize and manage content" },
        { href: "/writing-timer", label: "Writing Timer", icon: Calendar, description: "Track writing sessions" },
        { href: "/collaboration", label: "Real-Time Collaboration", icon: GitBranch, description: "Collaborative editing sessions" }
      ]
    },
    {
      id: "library",
      label: "Library",
      icon: Library,
      description: "Read and track progress",
      active: location.includes("/books") || location.includes("/library") || location.includes("/read") || location.includes("/writing-productivity"),
      subItems: [
        { href: "/books?tab=reading", label: "Currently Reading", icon: BookOpen, description: "Books you're actively reading" },
        { href: "/books", label: "Reading Experience", icon: BookOpen, description: "Professional reader with annotations" },
        { href: "/books?tab=drafts", label: "My Books", icon: FileText, description: "Your book collection and drafts" },
        { href: "/reading-analytics", label: "Reading Progress", icon: BarChart3, description: "Track reading progress and goals" }
      ]
    },
    {
      id: "photo-story-book",
      label: "Photo Story Book",
      icon: Camera,
      description: "Create multimedia story experiences",
      active: location.includes("/photo-books") || location.includes("/photo-story") || location.includes("/multimedia-creation") || location.includes("/photo-collaboration") || location.includes("/group-collections"),
      subItems: [
        { href: "/photo-books", label: "Photo Albums", icon: Camera, description: "Create beautiful albums with your memories" },
        { href: "/photo-story-creation", label: "Create Photo Story", icon: Camera, description: "Build multimedia photo narratives" },
        { href: "/journal-library", label: "Journal Library", icon: BookOpen, description: "Search and manage all your journals and photo stories" },
        { href: "/journal-sharing", label: "Share Journal as Blog", icon: Share2, description: "Transform journal entries into shareable blog posts" },
        { href: "/blog-analytics", label: "Blog Analytics", icon: BarChart3, description: "Track performance of your published journal blogs" },
        { href: "/photo-collaboration", label: "Collaborative Stories", icon: GitBranch, description: "Co-create with other authors" },
        { href: "/group-collections", label: "Group Collections", icon: Users, description: "Community photo story projects" },
        { href: "/multimedia-templates", label: "Story Templates", icon: FileText, description: "Pre-designed photo story layouts" },
        { href: "/photo-story-gallery", label: "Story Gallery", icon: Eye, description: "Browse published photo stories" },
        { href: "/multimedia-tools", label: "Editing Tools", icon: Edit3, description: "Advanced photo and text editing" }
      ]
    },
    {
      id: "marketplace",
      label: "Marketplace",
      icon: Store,
      description: "Publish and monetize",
      active: location.includes("/marketplace") || location.includes("/self-publishing") || location.includes("/analytics") || location.includes("/publishing-dashboard"),
      subItems: [
        { href: "/self-publishing", label: "Self-Publishing", icon: Store, description: "Publish your own books" },
        { href: "/publishing-dashboard", label: "Revenue Analytics", icon: BarChart3, description: "Track sales and earnings" },
        { href: "/marketplace", label: "Marketplace Browse", icon: ShoppingCart, description: "Discover and purchase books" },
        { href: "/analytics", label: "Book Promotion", icon: TrendingUp, description: "Marketing and promotion tools" }
      ]
    },
    {
      id: "community",
      label: "Community",
      icon: Users,
      description: "Collaborate and grow",
      active: location.includes("/community") || location.includes("/collaboration-sessions") || location.includes("/chat") || location.includes("/achievements") || location.includes("/book-collaboration") || location.includes("/chapter-collaboration") || location.includes("/messages"),
      subItems: [
        { href: "/book-collaboration", label: "Author Connections", icon: Users, description: "Connect with other authors" },
        { href: "/chapter-collaboration", label: "Collaboration Opportunities", icon: GitBranch, description: "Find collaboration projects" },
        { href: "/forum", label: "Discussion Forums", icon: MessageSquare, description: "Community discussions and support" },
        { href: "/collaboration-sessions", label: "Events & Live Sessions", icon: Calendar, description: "Live events and workshops" },
        { href: "/reader-author-interaction", label: "Reader Connections", icon: MessageSquare, description: "Connect with your readers" },
        { href: "/messages", label: "Direct Messages", icon: MessageSquare, description: "Private messaging system" },
        { href: "/achievements", label: "Community Achievements", icon: Trophy, description: "Recognition and milestones" }
      ]
    }
  ];

  // Find currently active section
  const activeSection = primarySections.find(section => section.active);

  const toggleSectionExpansion = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  // Check if we're on the Home page which needs full-width layout
  const isHomePage = location === "/";
  
  return (
    <>
      {/* Desktop Sidebar - Hidden on Home page */}
      <div className={`${isHomePage ? 'hidden' : 'hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 lg:z-40'}`}>
        <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center flex-shrink-0 px-6">
            <Link href="/" className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
              <span className="text-xl font-bold text-gray-900">BookBridge</span>
            </Link>
          </div>

          {/* Quick Actions Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Search className="w-4 h-4" />
              </Button>
              <NotificationBell />
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {/* Primary Sections */}
            {primarySections.map((section) => (
              <div key={section.id} className="space-y-1">
                <Collapsible
                  open={expandedSections.has(section.id) || section.active}
                  onOpenChange={() => toggleSectionExpansion(section.id)}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant={section.active ? "default" : "ghost"}
                      className={`w-full justify-between p-3 h-auto ${
                        section.active 
                          ? section.id === 'create' ? 'bg-blue-500 hover:bg-blue-600' 
                          : section.id === 'library' ? 'bg-gray-500 hover:bg-gray-600'
                          : section.id === 'marketplace' ? 'bg-green-500 hover:bg-green-600'
                          : section.id === 'community' ? 'bg-orange-500 hover:bg-orange-600'
                          : ''
                          : ''
                      }`}
                    >
                      <div className="flex items-center">
                        <section.icon className="w-5 h-5 mr-3" />
                        <div className="text-left">
                          <div className="font-medium">{section.label}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{section.description}</div>
                        </div>
                      </div>
                      {expandedSections.has(section.id) || section.active ? 
                        <ChevronDown className="w-4 h-4" /> : 
                        <ChevronRight className="w-4 h-4" />
                      }
                    </Button>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent className="space-y-1">
                    <div className="ml-8 space-y-1">
                      {section.subItems.map((item) => (
                        <Link key={item.href} href={item.href}>
                          <Button
                            variant={location === item.href || location.startsWith(item.href + "?") ? "secondary" : "ghost"}
                            size="sm"
                            className="w-full justify-start h-auto p-2"
                          >
                            <item.icon className="w-4 h-4 mr-2" />
                            <div className="text-left">
                              <div className="text-sm">{item.label}</div>
                              <div className="text-xs text-gray-500">{item.description}</div>
                            </div>
                          </Button>
                        </Link>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            ))}
          </nav>

          {/* Theme Toggle and Actions */}
          <div className="flex-shrink-0 p-4 border-t border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Theme</span>
              <ThemeToggle />
            </div>
            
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
        {/* Mobile Header - Fixed position */}
        <div className="mobile-header fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 h-14 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700" style={{ pointerEvents: 'auto' }}>
          <div onClick={() => console.log('🏠 Logo clicked!')} className="flex items-center cursor-pointer">
            <Link href="/" className="flex items-center">
              <BookOpen className="w-6 h-6 text-blue-600 mr-2" />
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
            </Link>
          </div>
          
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => console.log('🧪 TEST BUTTON CLICKED!')} 
              className="bg-red-500 text-white px-2 py-1 text-xs rounded z-50"
              style={{ pointerEvents: 'auto', zIndex: 9999 }}
            >
              TEST
            </button>
            <div onClick={() => console.log('🔍 Search clicked!')} style={{ pointerEvents: 'auto', zIndex: 50 }}>
              <SearchTrigger />
            </div>
            <div onClick={() => console.log('🔔 Notification clicked!')} style={{ pointerEvents: 'auto', zIndex: 50 }}>
              <NotificationBell />
            </div>
            <button 
              onClick={() => console.log('🧪 CQB TEST BUTTON CLICKED!')} 
              className="bg-red-500 text-white px-2 py-1 text-xs rounded"
            >
              TEST
            </button>
            <div onClick={() => console.log('🎨 Theme clicked!')} style={{ pointerEvents: 'auto', zIndex: 50 }}>
              <ThemeToggle />
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              style={{ pointerEvents: 'auto', zIndex: 50 }}
              onClick={() => {
                console.log('🍔 Hamburger clicked!');
                setIsMobileMenuOpen(!isMobileMenuOpen);
              }}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu - Slide from Left */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-[9999] transition-all duration-300"
            style={{ 
              zIndex: 9999,
              pointerEvents: 'auto'
            }}
          >
          {/* Overlay */}
          <div 
            className={`absolute inset-0 bg-black transition-opacity duration-300 ${
              isMobileMenuOpen ? 'opacity-50' : 'opacity-0'
            }`}
            onClick={() => setIsMobileMenuOpen(false)}
          />
          
          {/* Sliding Menu Panel */}
          <div 
            className={`absolute top-0 left-0 h-full w-80 bg-white dark:bg-gray-900 shadow-xl transform transition-transform duration-300 ease-in-out flex flex-col ${
              isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100">Navigation</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-safe">
              {/* Home Link */}
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>
                <Button 
                  variant={location === "/" ? "default" : "ghost"} 
                  className="w-full justify-start mb-4"
                >
                  <Home className="w-5 h-5 mr-3" />
                  Dashboard
                </Button>
              </Link>

              {/* Mobile sections with click dropdowns */}
              {primarySections.map((section) => (
                <div key={section.id} className="space-y-2">
                  <div 
                    className="flex items-center p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => {
                      setMobileDropdownOpen(
                        mobileDropdownOpen === section.id ? null : section.id
                      );
                    }}
                  >
                    <section.icon className="w-5 h-5 mr-3" />
                    <div className="flex-1">
                      <div className="font-medium">{section.label}</div>
                      <div className="text-xs text-gray-500">{section.description}</div>
                    </div>
                    <ChevronDown 
                      className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                        mobileDropdownOpen === section.id ? 'rotate-180' : ''
                      }`} 
                    />
                  </div>
                  
                  {/* Dropdown content - visible when clicked */}
                  {mobileDropdownOpen === section.id && (
                    <div className="ml-4 space-y-1 bg-white rounded-lg border border-gray-200 p-2">
                      {section.subItems.map((item) => (
                        <Link 
                          key={item.href} 
                          href={item.href}
                          onClick={() => {
                            setIsMobileMenuOpen(false);
                            setMobileDropdownOpen(null);
                          }}
                        >
                          <Button 
                            variant={location === item.href || location.startsWith(item.href + "?") ? "secondary" : "ghost"} 
                            size="sm" 
                            className="w-full justify-start h-auto p-3"
                          >
                            <item.icon className="w-4 h-4 mr-2 flex-shrink-0" />
                            <div className="text-left">
                              <div className="text-sm font-medium">{item.label}</div>
                              <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
                            </div>
                          </Button>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              
              {/* User Profile Section */}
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
    </>
  );
}