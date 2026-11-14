import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { canShowFeature, canShowAnalytics, featureLabel } from "@/lib/feature-availability";

import { NotificationBell, NotificationToast } from "@/components/notification-center";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";

import {
  BookOpen, Menu, X, Search, TrendingUp, Users, 
  BarChart3, MessageSquare, Settings, Crown, Compass,
  User, LogOut, Home, PenTool, Building2, Store,
  Heart, Target, Zap, Trophy, Activity, BookMarked,
  FileText, Globe, Headphones, Award, Star, Camera,
  Sparkles, Palette, Bot, Volume2, Wand2, Database,
  FlaskConical, Shield, Radio, UsersRound, ShoppingBag,
  Clock, Tag, Smartphone, Mail, Download, FolderOpen,
  Brain, Edit, Users2, Flame, ChevronDown, ChevronRight
} from "lucide-react";

const NAVIGATION_SECTIONS = [
  {
    id: 'home',
    title: 'Home',
    icon: Home,
    href: '/',
    items: []
  },
  {
    id: 'reading',
    title: 'Reading',
    icon: BookOpen,
    items: [
      { href: '/reader-dashboard', label: 'Reader Dashboard', icon: BookOpen },
      { href: '/books', label: 'Library', icon: BookMarked },
      { href: '/reader-gamification', label: 'Reading Achievements', icon: Trophy },
      { href: '/reader-motivation', label: 'Reader Motivation', icon: Heart }
    ]
  },
  {
    id: 'writing',
    title: 'Writing',
    icon: PenTool,
    items: [
      { href: '/writer-dashboard', label: "Author's Library", icon: BookOpen },
      { href: '/author-dashboard', label: 'Author Dashboard', icon: PenTool },
      { href: '/create-book', label: 'Create Book', icon: Edit },
      { href: '/author-books', label: 'Book Editor', icon: PenTool },
      { href: '/quote-books', label: 'Quote Books', icon: Heart },
      { href: '/photo-stories', label: 'Photo Story Books', icon: Camera },
      { href: '/writing-goals', label: 'Writing Goals', icon: Target },
      { href: '/writing-challenges', label: 'Writing Challenges', icon: Flame },
      { href: '/bullet-journal', label: 'Bullet Journal', icon: FileText },
      { href: '/writer-motivation', label: 'Writer Motivation', icon: Zap }
    ]
  },
  {
    id: 'tools',
    title: 'Tools',
    icon: Settings,
    items: [
      { href: '/ai-assistant', label: 'AI Writing Assistant', icon: Bot },
      { href: '/voice-ai', label: 'Voice AI', icon: Volume2 },
      { href: '/narration', label: 'Narration', icon: Volume2 },
      { href: '/ai-personalities', label: 'AI Personalities', icon: Sparkles },
      { href: '/ai-book-generation', label: 'AI Book Generation', icon: Wand2 },
      { href: '/ai-editing-suggestions', label: 'AI Editing', icon: Edit },
      { href: '/connect', label: 'Connect', icon: MessageSquare },
      { href: '/reading-timer', label: 'Session Timer', icon: Clock },
      { href: '/tag-recommendations', label: 'Tag Discovery', icon: Tag },
      { href: '/tag-management', label: 'Tag Management', icon: Tag },
      { href: '/tag-explorer', label: 'Tag Explorer', icon: Compass },
      { href: '/mobile-reader', label: 'Mobile Reader', icon: Smartphone },
      { href: '/multimedia-tools', label: 'Media Tools', icon: Camera },
      { href: '/cv-builder', label: 'CV Builder', icon: FileText },
      { href: '/marketing', label: 'Marketing Automation', icon: Mail },
      { href: '/custom-reporting-dashboard', label: 'Custom Reporting', icon: BarChart3 },
      { href: '/data-export-center', label: 'Data Export Centre', icon: Download },
      { href: '/repository', label: 'Repository', icon: FolderOpen }
    ]
  },
  {
    id: 'self-publishing',
    title: 'Self-Publishing',
    icon: FileText,
    items: [
      { href: '/self-publishing-marketplace', label: 'Marketplace', icon: Globe },
      { href: '/book-submission', label: 'Book Submission', icon: FileText },
      { href: '/self-publishing-workflow', label: 'Publishing Workflow', icon: Activity },
      { href: '/subscription-management', label: 'Billing & Subscription', icon: Settings },
      { href: '/payment-analytics', label: 'Revenue Analytics', icon: TrendingUp },
      { href: '/advanced-payment', label: 'Advanced Payment', icon: Shield }
    ]
  },
  {
    id: 'publishing',
    title: 'Publishing',
    icon: Store,
    items: [
      { href: '/enhanced-publisher-dashboard', label: 'Publishing Dashboard', icon: Building2 },
      { href: '/organization-dashboard', label: 'Organization Management', icon: Users2 },
      { href: '/subscription-management', label: 'Billing & Subscription', icon: Settings },
      { href: '/payment-analytics', label: 'Payment Analytics', icon: BarChart3 }
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics',
    icon: TrendingUp,
    items: [
      { href: '/achievements', label: 'Achievements', icon: Trophy },
      { href: '/reading-stats', label: 'Reading Analytics', icon: Activity },
      { href: '/writing-analytics', label: 'Writing Analytics', icon: TrendingUp },
      { href: '/revenue-analytics', label: 'Self-Publishing Analytics', icon: BarChart3 },
      { href: '/publisher-dashboard', label: 'Publisher Analytics', icon: Building2 },
      { href: '/tag-intelligence-dashboard', label: 'Tag Analysis', icon: Tag },
      { href: '/real-time-analytics', label: 'Real-Time Analytics', icon: Radio },
      { href: '/predictive-analytics', label: 'Predictive Analytics', icon: Brain },
      { href: '/collaboration-analytics', label: 'Collaboration Analytics', icon: Users },
      { href: '/prediction-reports', label: 'Predictive Reports', icon: FileText },
      { href: '/writing-productivity', label: 'Writing Productivity', icon: Zap }
    ]
  },
  {
    id: 'community',
    title: 'Community',
    icon: Users,
    items: [
      { href: '/collaboration-hub', label: 'Collaboration Hub', icon: Users },
      { href: '/community', label: 'Collaborative Collections', icon: Heart },
      { href: '/community-forum', label: 'Forum', icon: MessageSquare },
      { href: '/book-clubs', label: 'Book Clubs', icon: BookOpen },
      { href: '/live-sessions', label: 'Live Sessions', icon: Headphones },
      { href: '/collaboration-leaderboard', label: 'Collaboration Leaderboard', icon: Trophy },
      { href: '/collaboration-sessions', label: 'Active Sessions', icon: Activity },
      { href: '/real-time-collaboration', label: 'Real-Time Collaboration', icon: Radio },
      { href: '/collaboration-rewards', label: 'Collaboration Rewards', icon: Award },
      { href: '/book-collaboration', label: 'Multi Author Coordination', icon: Users2 },
      { href: '/community-guide', label: 'Community Guide', icon: Compass }
    ]
  },
  {
    id: 'family',
    title: 'Family Plan',
    icon: UsersRound,
    items: [
      { href: '/family', label: 'Family Dashboard', icon: UsersRound },
      { href: '/family/tutor', label: 'AI Tutor', icon: Brain }
    ]
  },
  {
    id: 'marketplace',
    title: 'Marketplace',
    icon: ShoppingBag,
    items: [
      { href: '/marketplace', label: 'AI Content Marketplace', icon: ShoppingBag },
      { href: '/marketplace/creator', label: 'Creator Dashboard', icon: Store }
    ]
  },
  {
    id: 'vip',
    title: 'VIP Lounge',
    icon: Crown,
    items: [
      { href: '/vip-lounge', label: 'VIP Dashboard', icon: Crown },
      { href: '/nexus-one/select-traits', label: 'Nexus-One Character Builder', icon: Sparkles },
      { href: '/email-broadcast', label: 'Email Broadcast', icon: Mail },
      { href: '/user-management', label: 'User Management', icon: Users },
      { href: '/author-management', label: 'Author Management', icon: PenTool },
      { href: '/database-monitoring', label: 'Database Monitoring', icon: Database },
      { href: '/ai-testing-zone', label: 'AI Testing Zone', icon: FlaskConical },
      { href: '/content-management', label: 'Content Management', icon: Shield },
      { href: '/platform-owner-analytics', label: 'Platform Owner Analytics', icon: BarChart3 }
    ]
  },
  {
    id: 'account',
    title: 'Account',
    icon: User,
    items: [
      { href: '/profile', label: 'Profile', icon: User },
      { href: '/theme-settings', label: 'Theme Color Settings', icon: Palette },
      { href: '/author-notification-settings', label: 'Notification Settings', icon: Settings },
      { href: '/platform-settings', label: 'Platform Settings', icon: Settings },
      { href: '/enterprise-analytics', label: 'Platform Analytics', icon: BarChart3 },
      { href: '/founding-members', label: 'Founding Members', icon: Crown }
    ]
  }
];

export function BulletproofNavigation() {
  const { user, isAuthenticated } = useAuth();
  const visibleSections = NAVIGATION_SECTIONS.map(section => ({
    ...section,
    items: section.items.filter(item => canShowFeature(user, item.href) && (section.id !== "analytics" || canShowAnalytics(user, item.href))).map(item => ({
      ...item, label: featureLabel(item.href, item.label),
    })),
  })).filter(section => section.href || section.items.length > 0);
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const activeSectionId = useMemo(() => {
    for (const section of NAVIGATION_SECTIONS) {
      if (section.href === location) return section.id;
      for (const item of section.items) {
        if (item.href === location || location.startsWith(item.href + '/')) {
          return section.id;
        }
      }
    }
    return null;
  }, [location]);

  useEffect(() => {
    if (activeSectionId && !expandedSections.has(activeSectionId)) {
      setExpandedSections(prev => new Set([...prev, activeSectionId]));
    }
  }, [activeSectionId]);

  const handleLogout = async () => {
    try {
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

  const isHomePage = location === "/";
  
  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Desktop Sidebar - Hidden on Home page */}
      <div className={`${isHomePage ? 'hidden' : 'hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 lg:z-40'}`}>
        <div className="flex flex-col h-full pt-5 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
          <div className="flex items-center flex-shrink-0 px-6">
            <Link href="/" className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">BookBridge</span>
            </Link>
          </div>

          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Search className="w-4 h-4" />
              </Button>
              <NotificationBell />
            </div>
            <Badge variant="secondary" className="text-xs">
              {visibleSections.reduce((acc, s) => acc + s.items.length, 0)} items
            </Badge>
          </div>

          <nav className="mt-4 flex-1 overflow-y-auto min-h-0 px-3 pb-4">
            {visibleSections.map((section) => {
              const SectionIcon = section.icon;
              const isExpanded = expandedSections.has(section.id);
              
              if (section.href) {
                const isActive = location === section.href;
                return (
                  <Link
                    key={section.id}
                    href={section.href}
                    className={`flex items-center px-3 py-2 mb-1 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <SectionIcon className="w-5 h-5 mr-3" />
                    {section.title}
                  </Link>
                );
              }
              
              return (
                <div key={section.id} className="mb-2">
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md transition-colors"
                  >
                    <div className="flex items-center">
                      <SectionIcon className="w-5 h-5 text-gray-500 dark:text-gray-400 mr-3" />
                      <span>{section.title}</span>
                    </div>
                    <div className="flex items-center">
                      <Badge variant="outline" className="mr-2 text-xs">
                        {section.items.length}
                      </Badge>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-100 dark:border-gray-700 pl-4">
                      {section.items.map((item) => {
                        const ItemIcon = item.icon;
                        const isActive = location === item.href;
                        
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
                              isActive
                                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                            }`}
                          >
                            <ItemIcon className="w-4 h-4 mr-3 flex-shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 p-4">
            <div className="flex items-center">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || 'User'} />
                <AvatarFallback className="bg-blue-100 text-blue-600">
                  {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="ml-3 flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">
                  {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
                </p>
                {user?.isFoundingAuthor && (
                  <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 mt-1">
                    <Crown className="w-3 h-3 mr-1" />
                    Founding #{user.foundingMemberNumber}
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="ml-2 p-1"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className={`${isHomePage ? 'hidden' : 'lg:hidden'}`}>
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-2 flex items-center justify-between sticky top-0 z-40">
          <Link href="/" className="flex items-center">
            <BookOpen className="w-6 h-6 text-blue-600 mr-2" />
            <span className="text-lg font-bold text-gray-900 dark:text-white">BookBridge</span>
          </Link>
          <div className="flex items-center space-x-2">
            <NotificationBell />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setIsMobileMenuOpen(false)} />
            <div className="fixed top-0 right-0 bottom-0 w-full max-w-sm bg-white dark:bg-gray-900 shadow-xl flex flex-col">
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
                <div className="flex items-center">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Menu</h2>
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {visibleSections.reduce((acc, s) => acc + s.items.length, 0)} items
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setIsMobileMenuOpen(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <ScrollArea className="flex-1">
                <nav className="p-4 space-y-2">
                  {visibleSections.map((section) => {
                    const SectionIcon = section.icon;
                    const isExpanded = expandedSections.has(section.id);
                    
                    if (section.href) {
                      const isActive = location === section.href;
                      return (
                        <Link
                          key={section.id}
                          href={section.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                            isActive
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                          }`}
                        >
                          <SectionIcon className="w-5 h-5 mr-3" />
                          {section.title}
                        </Link>
                      );
                    }
                    
                    return (
                      <div key={section.id} className="border border-gray-100 dark:border-gray-800 rounded-lg overflow-hidden">
                        <button
                          onClick={() => toggleSection(section.id)}
                          className="w-full flex items-center justify-between px-3 py-3 text-sm font-semibold text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                          <div className="flex items-center">
                            <SectionIcon className="w-5 h-5 text-gray-500 dark:text-gray-400 mr-3" />
                            <span>{section.title}</span>
                          </div>
                          <div className="flex items-center">
                            <Badge variant="outline" className="mr-2 text-xs">
                              {section.items.length}
                            </Badge>
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-gray-400" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="bg-white dark:bg-gray-900 divide-y divide-gray-50 dark:divide-gray-800">
                            {section.items.map((item) => {
                              const ItemIcon = item.icon;
                              const isActive = location === item.href;
                              
                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={() => setIsMobileMenuOpen(false)}
                                  className={`flex items-center px-4 py-3 text-sm transition-colors ${
                                    isActive
                                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                                  }`}
                                >
                                  <ItemIcon className="w-4 h-4 mr-3 flex-shrink-0" />
                                  <span className="truncate">{item.label}</span>
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </nav>
              </ScrollArea>

              <div className="border-t border-gray-200 dark:border-gray-800 p-4">
                <div className="flex items-center mb-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || 'User'} />
                    <AvatarFallback className="bg-blue-100 text-blue-600">
                      {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="ml-3 flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
                    </p>
                    {user?.isFoundingAuthor && (
                      <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 mt-1">
                        <Crown className="w-3 h-3 mr-1" />
                        Founding #{user.foundingMemberNumber}
                      </Badge>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="w-full justify-center"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <NotificationToast />
    </>
  );
}
