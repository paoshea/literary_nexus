import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { NotificationSystem } from "@/components/notification-system";
import { 
  isNavigationItemLocked, 
  canAccessFeature, 
  type SubscriptionTier,
  FEATURE_TIER_REQUIREMENTS 
} from "@/lib/subscription-utils";
import { UpgradePrompt } from "@/components/upgrade-prompt";
import { Lock } from "lucide-react";

// DEPLOYMENT-RESISTANT: Define complete navigation sections as module-level constant
const COMPLETE_NAVIGATION_SECTIONS = [
  {
    id: 'reading',
    title: 'Reading',
    icon: 'BookOpen',
    description: 'Discover and track your reading journey',
    subItems: [
      { href: '/books', label: 'Reader Dashboard', icon: 'Layout', description: 'Your personal reading workspace' },
      { href: '/book-clubs', label: 'Book Clubs', icon: 'Users', description: 'Join reading communities' },
      { href: '/mobile-reader', label: 'Mobile Reader', icon: 'BookOpen', description: 'Read on the go' },
      { href: '/offline-library', label: 'Offline Library', icon: 'BookOpen', description: 'Download books for offline reading' }
    ]
  },
  {
    id: 'writing',
    title: 'Writing',
    icon: 'PenTool',
    description: 'Create and manage your stories',
    subItems: [
      { href: '/author-books', label: 'Author Dashboard', icon: 'Layout', description: 'Complete writing workspace' },
      { href: '/quote-books', label: 'Quote Books', icon: 'Heart', description: 'Create and manage quote collections' },
      { href: '/photo-stories', label: 'Photo Stories', icon: 'Image', description: 'Create multimedia content' },
      { href: '/ai-assistant', label: 'AI Assistant', icon: 'Zap', description: 'Grammar and style assistance' },
      { href: '/ai-book-generator', label: 'AI Book Generator', icon: 'Zap', description: 'Generate books with AI' },
      { href: '/content-management', label: 'Content Management', icon: 'FileText', description: 'Organize writing projects' },
      { href: '/session-timer', label: 'Session Timer', icon: 'Timer', description: 'Productivity tracking' }
    ]
  },
  {
    id: 'marketplace',
    title: 'Publishing',
    icon: 'Store',
    description: 'Publish and discover content',
    subItems: [
      { href: '/self-publishing-marketplace', label: 'Self-Publishing Marketplace', icon: 'Store', description: 'Publish and sell books' },
      { href: '/organization-management', label: 'Publisher Organizations', icon: 'Users', description: 'Manage publishing organizations' },
      { href: '/payment-systems', label: 'Payment Systems', icon: 'Settings', description: 'Revenue processing and sharing' }
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics',
    icon: 'BarChart3',
    description: 'Track your progress and engagement',
    subItems: [
      { href: '/reading-stats', label: 'Reading Stats & Achievements', icon: 'BookOpen', description: 'Your reading analytics and achievements' },
      { href: '/author-analytics', label: 'Author Analytics', icon: 'PenTool', description: 'Writing progress and reader engagement' },
      { href: '/author-gamification', label: 'Author Achievements', icon: 'Trophy', description: 'Gamification system' },
      { href: '/collaboration-analytics', label: 'Collaboration Analytics', icon: 'BarChart3', description: 'Community engagement metrics' }
    ]
  },
  {
    id: 'community',
    title: 'Community',
    icon: 'Users',
    description: 'Connect with other writers and readers',
    subItems: [
      { href: '/collaboration-hub', label: 'Collaboration Hub', icon: 'Users', description: 'Lead collaborative projects' },
      { href: '/quote-books', label: 'Collaborative Collections', icon: 'Heart', description: 'Shared quote collections' },
      { href: '/community-forum', label: 'Forum', icon: 'MessageSquare', description: 'Community discussions' },
      { href: '/live-sessions', label: 'Live Sessions', icon: 'Calendar', description: 'Attend and host live sessions' }
    ]
  },
  {
    id: 'discover',
    title: 'Discover',
    icon: 'Compass',
    description: 'See what\'s live and what\'s next',
    subItems: [
      { href: '/featuring-now', label: 'Current Highlights', icon: 'Star', description: 'Featured content and highlights' },
      { href: '/coming-soon', label: 'Coming Soon', icon: 'Clock', description: 'Upcoming features and content' }
    ]
  },
  {
    id: 'account',
    title: 'Account',
    icon: 'User',
    description: 'Personal settings and preferences',
    subItems: [
      { href: '/profile', label: 'Profile', icon: 'User', description: 'Personal information and account settings' },
      { href: '/preferences', label: 'Preferences', icon: 'Settings', description: 'User application settings' },
      { href: '/platform-settings', label: 'Platform Settings', icon: 'Settings', description: 'Admin platform configuration' },
      { href: '/platform-owner-analytics', label: 'Platform Analytics', icon: 'BarChart3', description: 'Advanced platform metrics and insights' },
      { href: '/founding-members', label: 'Founding Members', icon: 'Crown', description: 'Founding member management' }
    ]
  }
];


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
  Compass,
  User,
  Smartphone,
  BookPlus,
  Quote,
  Handshake,
  ShoppingCart,
  Building
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

// DEPLOYMENT-RESISTANT NAVIGATION SECTIONS - Inline definition to prevent build corruption
const HARDCODED_NAVIGATION_SECTIONS = [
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
        label: 'Self-Publishing Marketplace', 
        icon: Layout, 
        description: 'Your publishing workspace and marketplace'
      },
      { 
        href: '/publisher-dashboard', 
        label: 'Publisher Organizations', 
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
    id: 'analytics',
    title: 'Analytics',
    icon: BarChart3,
    description: 'Track your progress and engagement',
    subItems: [
      { 
        href: '/real-time-analytics', 
        label: 'Real-Time Analytics', 
        icon: Zap, 
        description: 'Live dashboard updates with role-based metrics for Platform Owner, Author, and Reader'
      },
      { 
        href: '/reading-analytics', 
        label: 'Reading Stats & Achievements', 
        icon: BookOpen, 
        description: 'Reading progress, habits, streaks, and mood tracking'
      },
      { 
        href: '/author-analytics', 
        label: 'Author Analytics', 
        icon: TrendingUp, 
        description: 'Track your writing progress and reader engagement'
      },
      { 
        href: '/author-gamification', 
        label: 'Author Achievements', 
        icon: Trophy, 
        description: 'Writing streaks, mood tracking, and achievement progress'
      },
      { 
        href: '/collaboration-analytics', 
        label: 'Collaboration Analytics', 
        icon: BarChart3, 
        description: 'Community engagement and project metrics'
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
  },
  {
    id: 'account',
    title: 'Account',
    icon: User,
    description: 'Personal settings and preferences',
    subItems: [
      { 
        href: '/profile', 
        label: 'Profile', 
        icon: User, 
        description: 'Personal information and account settings'
      },
      { 
        href: '/settings', 
        label: 'Preferences', 
        icon: Settings, 
        description: 'User preferences and application settings'
      },
      { 
        href: '/platform-settings', 
        label: 'Platform Settings', 
        icon: Settings, 
        description: 'Admin platform configuration'
      },
      { 
        href: '/platform-owner-analytics', 
        label: 'Platform Analytics', 
        icon: BarChart3, 
        description: 'Advanced platform metrics and insights'
      },
      { 
        href: '/founding-members', 
        label: 'Founding Members', 
        icon: Crown, 
        description: 'Founding member management'
      }
    ]
  }
];

export function ImprovedNavigation() {
  const { user, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();
  const navigate = (path: string) => setLocation(path);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['discover']));
  
  // Use deployment-resistant navigation sections
  const navigationSections = useMemo(() => {
    // Map icon strings to actual icon components
    const iconMap: Record<string, any> = {
      BookOpen, PenTool, Users, BarChart3, Store, Search, Settings, 
      User, Crown, MessageSquare, Heart, Trophy, Calendar, 
      Star, Clock, Compass, Menu, X, ChevronDown, ChevronRight,
      Layout, FileText, Image, Zap, Timer
    };

    return HARDCODED_NAVIGATION_SECTIONS;
  }, []);

  // Get user subscription info for tier-based access control
  const userTier = (user?.subscriptionTier || 'free') as SubscriptionTier;
  const isFoundingMember = user?.isFoundingAuthor || user?.isFoundingReader || false;
  const lifetimeMembership = user?.lifetimeMembership || false;

  // Filter navigation items based on subscription tier
  const accessibleNavigationSections = useMemo(() => {
    return navigationSections.map(section => ({
      ...section,
      subItems: section.subItems.map((item: any) => {
        const isLocked = isNavigationItemLocked(
          item.href, 
          userTier, 
          isFoundingMember, 
          lifetimeMembership
        );
        
        return {
          ...item,
          isLocked,
          requiredTier: FEATURE_TIER_REQUIREMENTS[item.href] || 'free'
        };
      })
    }));
  }, [navigationSections, userTier, isFoundingMember, lifetimeMembership]);
  
  // Runtime validation to ensure all sections exist
  useEffect(() => {
    const requiredSections = ['reading', 'writing', 'marketplace', 'community', 'analytics', 'discover', 'account'];
    const actualSections = navigationSections.map((s: any) => s.id);
    const missingSections = requiredSections.filter(id => !actualSections.includes(id));
    
    if (navigationSections.length !== 7 || missingSections.length > 0) {
      console.error('🚨 DEPLOYMENT ERROR: Navigation sections corrupted. Expected 7, got:', navigationSections.length);
      console.error('🚨 Missing sections:', missingSections);
      console.error('🚨 Actual sections:', actualSections);
    } else {
      console.log('✅ All 7 navigation sections confirmed present:', actualSections);
    }
  }, [navigationSections]);

  // Log navigation sections for debugging
  useEffect(() => {
    console.log('🔧 Navigation Component Loaded');
    console.log('🔧 Total Navigation Sections Available:', navigationSections.length);
    console.log('🔧 Section IDs:', navigationSections.map((s: any) => s.id));
    console.log('🔧 Section Titles:', navigationSections.map((s: any) => s.title));
  }, [navigationSections]);

  // Robust navigation state management with deployment persistence
  useEffect(() => {
    if (!isAuthenticated) return;

    const initializeNavigation = () => {
      try {
        // First try sessionStorage for current session persistence
        const sessionStored = sessionStorage.getItem('navigation-expanded-sections');
        if (sessionStored) {
          const sectionsArray: string[] = JSON.parse(sessionStored);
          setExpandedSections(new Set<string>(sectionsArray));
          return;
        }

        // Then try localStorage for cross-deployment persistence
        const localStored = localStorage.getItem('navigation-expanded-sections');
        if (localStored) {
          const sectionsArray: string[] = JSON.parse(localStored);
          const restoredSections = new Set<string>(sectionsArray);
          setExpandedSections(restoredSections);
          // Copy to sessionStorage for current session
          sessionStorage.setItem('navigation-expanded-sections', JSON.stringify(sectionsArray));
          return;
        }

        // Default: expand all sections for new/first-time authenticated users
        const defaultSections = new Set(['reading', 'writing', 'publishing', 'analytics', 'community', 'discover', 'account']);
        setExpandedSections(defaultSections);
        const sectionsArray = Array.from(defaultSections);
        sessionStorage.setItem('navigation-expanded-sections', JSON.stringify(sectionsArray));
        localStorage.setItem('navigation-expanded-sections', JSON.stringify(sectionsArray));
        
      } catch (error) {
        // Fallback: expand all sections if storage fails
        const defaultSections = new Set(['reading', 'writing', 'publishing', 'analytics', 'community', 'discover', 'account']);
        setExpandedSections(defaultSections);
      }
    };

    // Small delay to ensure proper initialization after auth state change
    const timer = setTimeout(initializeNavigation, 100);
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  // Dual storage: save to both sessionStorage and localStorage
  useEffect(() => {
    if (expandedSections.size === 0) return; // Don't save empty state
    
    try {
      const sectionsArray = Array.from(expandedSections);
      sessionStorage.setItem('navigation-expanded-sections', JSON.stringify(sectionsArray));
      localStorage.setItem('navigation-expanded-sections', JSON.stringify(sectionsArray));
    } catch (error) {
      // Storage might not be available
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
              <Link href="/search">
                <Button variant="ghost" size="sm">
                  <Search className="w-4 h-4" />
                </Button>
              </Link>
              <NotificationSystem />
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                const allSections = new Set(['reading', 'writing', 'publishing', 'analytics', 'community', 'discover', 'account']);
                setExpandedSections(allSections);
              }}
              className="text-xs"
            >
              <Menu className="w-4 h-4 mr-1" />
              Expand All
            </Button>
          </div>



          {/* Home Navigation */}
          <div className="px-4 py-2 border-b border-gray-100">
            <Link href="/">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-left p-3 h-auto hover:bg-accent"
              >
                <Home className="w-5 h-5 mr-3" />
                <div>
                  <div className="font-medium">Home</div>
                  <div className="text-xs text-gray-500">Return to main dashboard</div>
                </div>
              </Button>
            </Link>
          </div>

          {/* Primary Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigationSections.map((section: any) => {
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
                  {section.subItems.map((item: any) => {
                    const isLocked = isNavigationItemLocked(item.href, userTier, isFoundingMember, lifetimeMembership);
                    
                    if (isLocked) {
                      return (
                        <UpgradePrompt
                          key={item.href}
                          currentTier={userTier}
                          requiredTier={(FEATURE_TIER_REQUIREMENTS[item.href] || 'reader') as SubscriptionTier}
                          featureName={item.label}
                          className="w-full"
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start h-auto p-3 opacity-50 cursor-not-allowed"
                            disabled
                          >
                            <item.icon className="w-4 h-4 mr-2 flex-shrink-0" />
                            <div className="text-left">
                              <div className="font-medium text-gray-900 flex items-center gap-2">
                                {item.label}
                                <Lock className="w-3 h-3 text-gray-400" />
                              </div>
                              <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
                            </div>
                          </Button>
                        </UpgradePrompt>
                      );
                    }
                    
                    return (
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
                    );
                  })}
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
            <Button
              variant="ghost"
              size="sm"
              className="p-1"
              onClick={() => navigate('/search')}
            >
              <Search className="h-4 w-4" />
            </Button>
            <NotificationSystem />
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
            <div className="fixed top-0 left-0 h-full w-80 bg-white dark:bg-gray-900 shadow-xl transform transition-transform duration-300 ease-in-out translate-x-0 flex flex-col max-h-screen">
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
              
              {/* Mobile Menu Content - Scrollable with forced height */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 h-0" style={{height: 'calc(100vh - 80px)'}}>
                
                {/* Home Navigation - Mobile */}
                <div className="mb-4 border-b border-gray-200 pb-4">
                  <Link href="/">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-left p-3 h-auto hover:bg-accent"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Home className="w-5 h-5 mr-3" />
                      <div>
                        <div className="font-medium">Home</div>
                        <div className="text-xs text-gray-500">Return to main dashboard</div>
                      </div>
                    </Button>
                  </Link>
                </div>
                
                {/* Debug Section Counter */}
                <div className="text-xs text-gray-500 mb-4 p-2 bg-yellow-50 rounded border">
                  Sections Available: {navigationSections.length}/7
                  <br />
                  Sections: {navigationSections.map((s: any) => s.title).join(', ')}
                </div>

                {/* Navigation Sections - Mobile */}
                {navigationSections.map((section: any, index: number) => {
                  console.log('🔧 Rendering Mobile Section:', section.id, section.title, `(${index + 1}/${navigationSections.length})`);
                  return (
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
                        {section.subItems.map((item: any) => (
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
                  );
                })}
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