import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";

interface NavigationSubItem {
  href: string;
  label: string;
  icon: any;
  description: string;
  adminOnly?: boolean;
}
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
  ChevronDown,
  ChevronRight,
  BookOpen,
  Settings,
  UserIcon,
  PenTool,
  MessageSquare,
  Image,
  FileText,
  BarChart3,
  Trophy,
  Star,
  Heart,
  TrendingUp,
  Calendar,
  Clock,
  Filter,
  Palette,
  Layout,
  Zap,
  Gift,
  Crown,
  Globe,
  Timer,
  Compass
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

// Navigation sections configuration
const navigationSections = [
  {
    id: 'reading',
    title: 'Reading',
    icon: BookOpen,
    description: 'Discover and track your reading journey',
    subItems: [
      { 
        href: '/books', 
        label: 'Reader Dashboard', 
        icon: Layout, 
        description: 'Your personal reading workspace'
      },
      { 
        href: '/book-clubs', 
        label: 'Book Clubs', 
        icon: Users, 
        description: 'Join reading communities'
      },
      { 
        href: '/reader-gamification', 
        label: 'Reader Achievements', 
        icon: Trophy, 
        description: 'Streaks, mood tracking, and gamified progress'
      },
      { 
        href: '/mobile-reader', 
        label: 'Mobile Reader', 
        icon: Globe, 
        description: 'Optimized mobile reading experience'
      },
      { 
        href: '/offline-library', 
        label: 'Offline Library', 
        icon: FileText, 
        description: 'Download books for offline reading'
      }
    ]
  },
  {
    id: 'writing',
    title: 'Writing',
    icon: Edit3,
    description: 'Create and manage your stories',
    subItems: [
      { 
        href: '/author-books', 
        label: 'Author Dashboard', 
        icon: Layout, 
        description: 'Your writing workspace and book management'
      },

      { 
        href: '/quote-books', 
        label: 'Quote Books', 
        icon: BookOpen, 
        description: 'Personal quote collections'
      },
      { 
        href: '/photo-story-creation', 
        label: 'Photo Stories', 
        icon: Image, 
        description: 'Create multimedia photo stories'
      },
      { 
        href: '/ai-assistant', 
        label: 'AI Assistant', 
        icon: Zap, 
        description: 'Get writing help from AI'
      },
      { 
        href: '/book-generation', 
        label: 'AI Book Generator', 
        icon: Zap, 
        description: 'Generate complete books with AI'
      },
      { 
        href: '/content-management', 
        label: 'Content Management', 
        icon: FileText, 
        description: 'Advanced content organization tools'
      },
      { 
        href: '/author-gamification', 
        label: 'Author Achievements', 
        icon: Trophy, 
        description: 'Writing streaks, mood tracking, and progress rewards'
      },
      { 
        href: '/writer/session-timer', 
        label: 'Session Timer', 
        icon: Clock, 
        description: 'Time your writing sessions'
      }
    ]
  },
  {
    id: 'marketplace',
    title: 'Publishing',
    icon: Store,
    description: 'Publish and discover content',
    subItems: [
      { 
        href: '/self-publishing-marketplace', 
        label: 'Publisher Dashboard', 
        icon: Layout, 
        description: 'Your publishing workspace and marketplace'
      },
      { 
        href: '/publisher-dashboard', 
        label: 'Organization Management', 
        icon: BarChart3, 
        description: 'Organization settings and team management'
      },
      { 
        href: '/advanced-payment', 
        label: 'Payment Systems', 
        icon: Store, 
        description: 'Advanced payment processing and monetization'
      }
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics',
    icon: BarChart3,
    description: 'Track your progress and engagement',
    subItems: [
      { 
        href: '/author-analytics', 
        label: 'Author Analytics', 
        icon: TrendingUp, 
        description: 'Track your writing progress and reader engagement'
      },
      { 
        href: '/reading-analytics', 
        label: 'Reading Stats', 
        icon: BookOpen, 
        description: 'Reading progress and habits'
      },
      { 
        href: '/collaboration-analytics', 
        label: 'Collaboration Analytics', 
        icon: Users, 
        description: 'Community engagement and project metrics'
      },
      { 
        href: '/author-gamification', 
        label: 'Author Achievements', 
        icon: Trophy, 
        description: 'Writing streaks, mood tracking, and achievement progress'
      },
      { 
        href: '/my-analytics', 
        label: 'Personal Analytics', 
        icon: BarChart3, 
        description: 'Individual performance metrics'
      }
    ]
  },
  {
    id: 'community',
    title: 'Community',
    icon: Users,
    description: 'Connect with other writers and readers',
    subItems: [
      { 
        href: '/collaboration', 
        label: 'Collaboration Hub', 
        icon: Users, 
        description: 'Work together on projects'
      },
      { 
        href: '/community', 
        label: 'Collaborative Collections', 
        icon: BookOpen, 
        description: 'Shared quote books'
      },
      { 
        href: '/community-forum', 
        label: 'Forum', 
        icon: MessageSquare, 
        description: 'Community discussions'
      },
      { 
        href: '/collaboration-sessions', 
        label: 'Live Sessions', 
        icon: Calendar, 
        description: 'Real-time Engagements'
      }
    ]
  },
  {
    id: 'discover',
    title: 'Discover',
    icon: Compass,
    description: 'See what\'s live and what\'s next',
    subItems: [
      { 
        href: '/coming-soon', 
        label: 'Coming Soon', 
        icon: Clock, 
        description: 'Upcoming features and roadmap'
      },
      { 
        href: '/featuring-now', 
        label: 'Current Highlights', 
        icon: Star, 
        description: 'Featured content and highlights'
      }
    ]
  }
];

// Add Settings section before the closing bracket
if (typeof window !== 'undefined') {
  navigationSections.push({
    id: 'settings',
    title: 'Settings',
    icon: Settings,
    description: 'Account and platform configuration',
    subItems: [
      { 
        href: '/platform-settings', 
        label: 'Platform Settings', 
        icon: Settings, 
        description: 'Admin platform configuration',
        adminOnly: true
      } as NavigationSubItem,
      { 
        href: '/platform-owner-analytics', 
        label: 'Platform Analytics', 
        icon: BarChart3, 
        description: 'Advanced platform metrics and insights',
        adminOnly: true
      } as NavigationSubItem,
      { 
        href: '/founding-members', 
        label: 'Founding Members', 
        icon: Crown, 
        description: 'Founding member management',
        adminOnly: true
      } as NavigationSubItem
    ]
  });
}

export function ImprovedNavigation() {
  const { user } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['discover']));

  // Load expanded sections from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('navigation-expanded-sections');
      if (saved) {
        const parsedArray = JSON.parse(saved) as string[];
        const parsedSections = new Set(parsedArray);
        setExpandedSections(parsedSections);
      } else {
        // Default to having discover expanded on first load
        const defaultSections = new Set(['discover']);
        setExpandedSections(defaultSections);
        localStorage.setItem('navigation-expanded-sections', JSON.stringify(['discover']));
      }
    } catch (error) {
      // Fallback to discover expanded
      const fallbackSections = new Set(['discover']);
      setExpandedSections(fallbackSections);
    }
  }, []);

  // Save expanded sections to localStorage whenever they change
  useEffect(() => {
    try {
      const sectionsArray: string[] = [];
      expandedSections.forEach(section => sectionsArray.push(section));
      localStorage.setItem('navigation-expanded-sections', JSON.stringify(sectionsArray));
    } catch (error) {
      // localStorage might not be available
    }
  }, [expandedSections]);

  const handleLogout = async () => {
    try {
      console.log("Logout requested");
      // Redirect to logout endpoint which will clear the session
      window.location.href = "/api/logout";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const toggleSection = (sectionId: string) => {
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

          {/* Role-Based Dashboard Entry */}
          <div className="px-4 py-2 border-b border-gray-100">
            {user?.isAuthor && (
              <Link href="/author-books">
                <Button
                  variant={location === "/author-books" || location === "/dashboard" ? "secondary" : "ghost"}
                  className="w-full justify-start p-3 h-auto"
                >
                  <PenTool className="w-5 h-5 mr-3 text-blue-600" />
                  <div className="text-left">
                    <div className="font-medium text-gray-900">Author Dashboard</div>
                    <div className="text-xs text-gray-500">Your books and writing tools</div>
                  </div>
                </Button>
              </Link>
            )}
            {user?.platformRole === 'reader' && !user?.isAuthor && (
              <Link href="/books">
                <Button
                  variant={location === "/books" || location === "/dashboard" ? "secondary" : "ghost"}
                  className="w-full justify-start p-3 h-auto"
                >
                  <Library className="w-5 h-5 mr-3 text-green-600" />
                  <div className="text-left">
                    <div className="font-medium text-gray-900">Reader Dashboard</div>
                    <div className="text-xs text-gray-500">Your library and reading progress</div>
                  </div>
                </Button>
              </Link>
            )}
            {user?.platformRole === 'publisher' && (
              <Link href="/self-publishing-marketplace">
                <Button
                  variant={location === "/self-publishing-marketplace" || location === "/dashboard" ? "secondary" : "ghost"}
                  className="w-full justify-start p-3 h-auto"
                >
                  <Store className="w-5 h-5 mr-3 text-purple-600" />
                  <div className="text-left">
                    <div className="font-medium text-gray-900">Publisher Dashboard</div>
                    <div className="text-xs text-gray-500">Marketplace and revenue analytics</div>
                  </div>
                </Button>
              </Link>
            )}
          </div>

          {/* Primary Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigationSections.map((section) => {
              const isExpanded = expandedSections.has(section.id);
              return (
                <Collapsible
                  key={section.id}
                  open={isExpanded}
                  onOpenChange={() => toggleSection(section.id)}
                >
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between p-3 h-auto hover:bg-gray-50"
                  >
                    <div className="flex items-center">
                      <section.icon className="w-5 h-5 mr-3 text-gray-500" />
                      <div className="text-left">
                        <div className="font-medium text-gray-900">{section.title}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{section.description}</div>
                      </div>
                    </div>
                    {expandedSections.has(section.id) ? (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 ml-8 mt-1">
                  {section.subItems
                    .filter(item => !item.adminOnly || user?.isPlatformAdmin)
                    .map((item) => (
                    <Link key={item.href} href={item.href}>
                      <Button
                        variant={location === item.href || location.startsWith(item.href + "?") ? "secondary" : "ghost"}
                        size="sm"
                        className="w-full justify-start h-auto p-3"
                      >
                        <item.icon className="w-4 h-4 mr-2 flex-shrink-0" />
                        <div className="text-left">
                          <div className="font-medium text-gray-900">{item.label}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
                        </div>
                      </Button>
                    </Link>
                  ))}
                </CollapsibleContent>
                </Collapsible>
              );
            })}
          </nav>

          {/* User Profile Section */}
          {user && (
            <div className="flex-shrink-0 p-4 border-t border-gray-200">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="w-full p-3 h-auto justify-start">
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
          )}
        </div>
      </div>

      {/* Mobile Navigation - Always visible on mobile */}
      <div className="lg:hidden">
        {/* Mobile Header - Original working form */}
        <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white text-lg" />
            </div>
            <span className="text-xl font-serif font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
          </Link>
          
          <div className="flex items-center space-x-1">
            <Link href="/search">
              <Button variant="ghost" size="sm" className="p-1">
                <Search className="h-4 w-4" />
              </Button>
            </Link>
            <NotificationBell />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden p-1"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu Overlay - Slide from left */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[9999] lg:hidden">
            <div 
              className="fixed inset-0 bg-black bg-opacity-50"
              onClick={() => setIsMobileMenuOpen(false)} 
            />
            <div className="fixed top-0 left-0 h-full w-80 bg-white dark:bg-gray-900 shadow-xl transform transition-transform duration-300 ease-in-out translate-x-0 flex flex-col">
              {/* Mobile Menu Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <div className="flex items-center">
                  <BookOpen className="w-6 h-6 text-blue-600 mr-2" />
                  <span className="text-lg font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              {/* Mobile Menu Content - Scrollable */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                {/* Quick Navigation Links */}
                <div className="mb-6 space-y-2">
                  {/* Role-based unified dashboard */}
                  {user?.isAuthor && (
                    <Link href="/author-books" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full justify-start">
                        <PenTool className="w-4 h-4 mr-2" />
                        Author Dashboard
                      </Button>
                    </Link>
                  )}
                  {user?.platformRole === 'reader' && !user?.isAuthor && (
                    <Link href="/books" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full justify-start">
                        <Library className="w-4 h-4 mr-2" />
                        Reader Dashboard
                      </Button>
                    </Link>
                  )}
                  {user?.platformRole === 'publisher' && (
                    <Link href="/self-publishing-marketplace" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full justify-start">
                        <Store className="w-4 h-4 mr-2" />
                        Publisher Dashboard
                      </Button>
                    </Link>
                  )}
                  {/* Fallback for users without specific roles */}
                  {!user?.isAuthor && user?.platformRole !== 'reader' && user?.platformRole !== 'publisher' && (
                    <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full justify-start">
                        <Home className="w-4 h-4 mr-2" />
                        Home
                      </Button>
                    </Link>
                  )}
                </div>

                {/* Navigation Sections */}
                {navigationSections.map((section) => (
                  <Collapsible
                    key={section.id}
                    open={expandedSections.has(section.id)}
                    onOpenChange={() => toggleSection(section.id)}
                  >
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        className="w-full justify-between p-3 h-auto hover:bg-gray-50 mb-2"
                      >
                        <div className="flex items-center">
                          <section.icon className="w-5 h-5 mr-3 text-gray-500" />
                          <div className="text-left">
                            <div className="font-medium text-gray-900 dark:text-gray-100">{section.title}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{section.description}</div>
                          </div>
                        </div>
                        {expandedSections.has(section.id) ? (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        )}
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="space-y-1 ml-8 mb-4">
                      {section.subItems.map((item) => (
                        <Link 
                          key={item.href} 
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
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
                    </CollapsibleContent>
                  </Collapsible>
                ))}
                
                {/* User Profile Section */}
                {user && (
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
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}