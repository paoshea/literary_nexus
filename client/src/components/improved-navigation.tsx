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
  Globe
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

// Navigation sections configuration
const navigationSections = [
  {
    id: 'writing',
    title: 'Writing',
    icon: Edit3,
    description: 'Create and manage your stories',
    subItems: [
      { 
        href: '/writing', 
        label: 'My Stories', 
        icon: Library, 
        description: 'View all your stories'
      },
      { 
        href: '/writing/new-story', 
        label: 'New Story', 
        icon: PenTool, 
        description: 'Start writing a new story'
      },
      { 
        href: '/collaborative-quote-book-working', 
        label: 'Quote Books', 
        icon: BookOpen, 
        description: 'Collaborative quote collections'
      },
      { 
        href: '/writing/ai-assistant', 
        label: 'AI Assistant', 
        icon: Zap, 
        description: 'Get writing help from AI'
      }
    ]
  },
  {
    id: 'reading',
    title: 'Reading',
    icon: BookOpen,
    description: 'Discover and engage with content',
    subItems: [
      { 
        href: '/reading', 
        label: 'Library', 
        icon: Library, 
        description: 'Browse available books'
      },
      { 
        href: '/reading/recommendations', 
        label: 'Recommendations', 
        icon: Star, 
        description: 'Personalized suggestions'
      },
      { 
        href: '/reading/bookmarks', 
        label: 'Bookmarks', 
        icon: Heart, 
        description: 'Your saved content'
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
        href: '/community', 
        label: 'Discussions', 
        icon: MessageSquare, 
        description: 'Join conversations'
      },
      { 
        href: '/community/challenges', 
        label: 'Challenges', 
        icon: Trophy, 
        description: 'Writing challenges'
      },
      { 
        href: '/community/events', 
        label: 'Events', 
        icon: Calendar, 
        description: 'Upcoming events'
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
        href: '/analytics', 
        label: 'Overview', 
        icon: TrendingUp, 
        description: 'Performance dashboard'
      },
      { 
        href: '/analytics/writing', 
        label: 'Writing Stats', 
        icon: Edit3, 
        description: 'Writing analytics'
      },
      { 
        href: '/analytics/reading', 
        label: 'Reading Stats', 
        icon: BookOpen, 
        description: 'Reading progress'
      }
    ]
  }
];

export function ImprovedNavigation() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState<string | null>(null);

  const handleLogout = async () => {
    try {
      await logout();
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

          {/* Primary Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigationSections.map((section) => (
              <Collapsible
                key={section.id}
                open={expandedSections.has(section.id)}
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
                  {section.subItems.map((item) => (
                    <Link key={item.href} href={item.href}>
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
          </nav>

          {/* User Profile Section */}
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
            <div onClick={() => console.log('🔔 Notification clicked!')} style={{ pointerEvents: 'auto', zIndex: 50 }}>
              <NotificationBell />
            </div>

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
              {/* Mobile Menu Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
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
              
              {/* Mobile Menu Content */}
              <div className="flex-1 overflow-y-auto p-4">
                {/* Navigation Sections */}
                {navigationSections.map((section) => (
                  <div key={section.id} className="mb-4">
                    <div 
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => setMobileDropdownOpen(mobileDropdownOpen === section.id ? null : section.id)}
                    >
                      <div className="flex items-center">
                        <section.icon className="w-5 h-5 mr-3 text-gray-500" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-100">{section.title}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{section.description}</div>
                        </div>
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
          </div>
        )}
      </div>
    </>
  );
}