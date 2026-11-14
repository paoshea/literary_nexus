import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { usePublisherAccess } from "@/hooks/usePublisherAccess";
import { hasAccess, isLocked, getUserTier, getUpgradeInfo } from "@/lib/subscription-utils";
import { canShowFeature, canShowAnalytics, featureLabel } from "@/lib/feature-availability";
import { Lock, Sun, Moon } from "lucide-react";
import { useEnhancedTheme } from "@/components/enhanced-theme-provider";
import { 
  BookOpen, 
  PenTool, 
  Settings,
  Store, 
  TrendingUp, 
  Users, 
  Compass, 
  User,
  ChevronRight,
  Home,
  FileText,
  Crown,
  UsersRound,
  ShoppingBag,
  Bot,
  Volume2,
  Sparkles,
  Wand2,
  Database,
  FlaskConical,
  Shield,
  Trophy,
  Radio
} from "lucide-react";

// Original 10-section navigation structure (restored from unauthorized consolidation)
const DESKTOP_NAVIGATION_CONFIG = [
  {
    id: "home",
    title: "Home",
    icon: Home,
    href: "/",
    description: "Dashboard overview"
  },
  {
    id: "reading", 
    title: "Reading",
    icon: BookOpen,
    items: [
      { href: "/reader-dashboard", label: "Reader Dashboard", description: "Reader workspace" },
      { href: "/books", label: "Library", description: "Your books and reading" },
      { href: "/offline-library", label: "Offline Library", description: "Download books for reading without internet" },
      { href: "/reader-gamification", label: "Reading Achievements", description: "Goals and progress" },
      { href: "/reader-motivation", label: "Reader Motivation", description: "Reading motivation and engagement" },
      { href: "/reader-analytics", label: "Reader Analytics", description: "Detailed reading patterns, habits, and insights" },
      { href: "/reader-author-interaction", label: "Author Interactions", description: "Message and engage with authors directly" },
      { href: "/learning-center", label: "Learning Center", description: "AI reading practice, vocabulary training and skill modules" }
    ]
  },
  {
    id: "writing",
    title: "Writing", 
    icon: PenTool,
    items: [
      { href: "/writer-dashboard", label: "Author's Library", description: "Your writing workspace and book collection" },
      { href: "/author-dashboard", label: "Author Dashboard", description: "Writing workspace" },
      { href: "/create-book", label: "Create Book", description: "Start new book" },
      { href: "/author-books", label: "Book Editor", description: "Edit existing books" },
      { href: "/quote-books", label: "Quote Books", description: "Personal quote collections" },
      { href: "/photo-stories", label: "Photo Story Books", description: "Multimedia content creation" },

      { href: "/author-gamification", label: "Author Gamification", description: "Writing streaks, XP, levels and author achievements" },
      { href: "/writing-goals", label: "Writing Goals", description: "Goal tracking" },
      { href: "/writing-challenges", label: "Writing Challenges", description: "Community challenges" },
      { href: "/writing-sprints", label: "Writing Sprints", description: "Timed distraction-free writing sessions" },
      { href: "/bullet-journal", label: "Bullet Journal", description: "Writing organization" },
      { href: "/journal-library", label: "Journal Library", description: "Your personal journal entries and writing notes" },
      { href: "/journal-sharing", label: "Journal Sharing", description: "Publish and share journal entries as blog posts" },
      { href: "/writer-motivation", label: "Writer Motivation", description: "Writing motivation and inspiration" },
      { href: "/writing-mood", label: "Writing Mood Tracker", description: "Log energy, mood, and motivation before each session" },
      { href: "/writing-session-timer", label: "Writing Session Timer", description: "Timed writing sessions with word count and goals" }
    ]
  },
  {
    id: "tools",
    title: "Tools",
    icon: Settings,
    items: [
      { href: "/ai-assistant", label: "AI Writing Assistant", description: "AI-powered writing help and content generation" },
      { href: "/voice-ai", label: "Voice AI", description: "Text-to-speech, voice commands, and audiobook generation" },
      { href: "/narration", label: "Narration", description: "Listen to your library and private manuscripts with your device voice" },
      { href: "/ai-personalities", label: "AI Personalities", description: "Create and manage AI persona characters" },
      { href: "/ai-book-generation", label: "AI Book Generation", description: "Generate complete books with AI assistance" },
      { href: "/ai-editing-suggestions", label: "AI Editing", description: "AI-powered editing recommendations" },
      { href: "/connect", label: "Connect", description: "Direct messaging with authors, readers, and publishers" },
      { href: "/reading-timer", label: "Session Timer", description: "Track reading and writing time and focus" },
      { href: "/tag-recommendations", label: "Tag Discovery", description: "Find relevant tags for your content" },
      { href: "/tag-management", label: "Tag Management", description: "Organize and manage content tags" },
      { href: "/tag-explorer", label: "Tag Explorer", description: "Browse and discover content tags" },
      { href: "/mobile-reader", label: "Mobile Reader", description: "PWA reading experience" },
      { href: "/multimedia-tools", label: "Media Tools", description: "Professional media processing" },
      { href: "/cv-builder", label: "CV Builder", description: "Create professional literary-focused CVs with LaTeX templates" },
      { href: "/workflow-automation", label: "Workflow Automation", description: "Automate publishing tasks and content workflows" },
      { href: "/marketing", label: "Marketing Automation", description: "Email campaigns and reader engagement" },
      { href: "/custom-reporting-dashboard", label: "Custom Reporting", description: "Advanced analytics and custom reports" },
      { href: "/data-export-center", label: "Data Export Centre", description: "Export and analyze your platform data" },
      { href: "/repository", label: "Repository", description: "Export, view, download, and email family book quotes" }
    ]
  },
  {
    id: "self-publishing",
    title: "Self-Publishing",
    icon: FileText,
    items: [
      { href: "/self-publishing-marketplace", label: "Marketplace", description: "Publish and sell books" },
      { href: "/book-submission", label: "Book Submission", description: "Submit books for publishing" },
      { href: "/self-publishing-workflow", label: "Publishing Workflow", description: "Automated publishing process with budget templates" },
      { href: "/subscription-management", label: "Billing & Subscription", description: "Manage your plan, payments, and billing" },
      { href: "/payment-analytics", label: "Revenue Analytics", description: "Track earnings and optimize revenue" },
      { href: "/advanced-payment", label: "Advanced Payment", description: "Advanced payment processing options" },
      { href: "/docs/features/completed/monetization/SELF_PUBLISHER.md", label: "Self-Publisher Guide", description: "Complete self-publisher business documentation" }
    ]
  },
  {
    id: "publishing",
    title: "Publishing",
    icon: Store,
    items: [
      { href: "/enhanced-publisher-dashboard", label: "Publishing Dashboard", description: "Advanced publisher tools with Overview/Authors/Revenue/Submissions" },
      { href: "/publisher-org-dashboard", label: "Organization Dashboard", description: "Live roster, submissions, and revenue per publisher org" },
      { href: "/publisher/dashboard", label: "Live Publisher Dashboard", description: "Live KPIs, top authors, recent submissions, and revenue trends for your publishing organization" },
      { href: "/organization-dashboard", label: "Organization Management", description: "Comprehensive organization management - teams, collaborative workflows, enterprise multi-tenant dashboard with white-label branding" },
      { href: "/subscription-management", label: "Billing & Subscription", description: "Comprehensive billing management - plans, payments, usage, and revenue processing" },
      { href: "/payment-analytics", label: "Payment Analytics", description: "Advanced revenue insights and optimization" },
      { href: "/publishing-overview", label: "Publishing Overview", description: "Sales, revenue, and publishing performance at a glance" },
      { href: "/author-management-portal", label: "Author Management Portal", description: "Manage authors, books, and publishing workflows" },
      { href: "/plans", label: "Subscription Plans", description: "Browse and upgrade your BookBridge plan" },
      { href: "/docs/features/completed/monetization/PUBLISHER.md", label: "Publisher Guide", description: "Complete publisher organizational documentation" }
    ]
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: TrendingUp,
    items: [
      { href: "/achievements", label: "Achievements", description: "Unlock milestones and track progress" },
      { href: "/achievements-dashboard", label: "Achievement Dashboard", description: "Detailed achievement progress, badges, and milestones" },
      { href: "/reading-stats", label: "Reading Analytics", description: "Reading progress tracking and insights" },
      { href: "/reading-wrapped", label: `${new Date().getFullYear() - 1} Wrapped`, description: "Your year in books — stats and highlights" },
      { href: "/blog-analytics", label: "Blog Analytics", description: "Performance metrics for your published journal posts" },
      { href: "/writing-analytics", label: "Writing Analytics", description: "Author insights and writing metrics" },
      { href: "/revenue-analytics", label: "Self-Publishing Analytics", description: "Sales performance and business insights" },
      { href: "/publisher-dashboard", label: "Publisher Analytics", description: "Business analytics and insights" },
      { href: "/tag-intelligence-dashboard", label: "Tag Analysis", description: "Comprehensive tag usage insights and trends" },
      { href: "/real-time-analytics", label: "Real-Time Analytics", description: "Live platform performance metrics" },
      { href: "/predictive-analytics", label: "Predictive Analytics", description: "AI-powered forecasting and trends" },
      { href: "/collaboration-analytics", label: "Collaboration Analytics", description: "Community engagement and collaboration metrics" },
      { href: "/prediction-reports", label: "Predictive Reports", description: "Detailed ML prediction analysis with confidence scoring" },
      { href: "/writing-productivity", label: "Writing Productivity", description: "Track writing productivity metrics" }
    ]
  },
  {
    id: "community",
    title: "Community",
    icon: Users,
    items: [
      { href: "/discover", label: "Discover", description: "Explore books, authors & reading communities" },
      { href: "/feed", label: "Activity Feed", description: "Live activity from authors & readers you follow" },
      { href: "/featuring-now", label: "Featuring Now", description: "Current platform highlights and featured authors" },
      { href: "/social-gamification", label: "Social Gamification", description: "Community leaderboards, badges, and social challenges" },
      { href: "/collaboration-hub", label: "Collaboration Hub", description: "Work together on projects" },
      { href: "/community", label: "Collaborative Collections", description: "Family Book access" },
      { href: "/community-forum", label: "Forum", description: "Community discussions" },
      { href: "/author-qa", label: "Author Q&A", description: "Live author Q&A sessions and AMAs" },
      { href: "/book-clubs", label: "Book Clubs", description: "Community reading groups" },
      { href: "/co-reading", label: "Co-Reading", description: "Read together in a shared live session with chat" },
      { href: "/live-sessions", label: "Live Sessions", description: "Real-time events" },
      { href: "/collaboration-leaderboard", label: "Collaboration Leaderboard", description: "Top collaborators and rankings" },
      { href: "/collaboration-sessions", label: "Active Sessions", description: "View and join collaboration sessions" },
      { href: "/real-time-collaboration", label: "Real-Time Collaboration", description: "Live collaborative editing" },
      { href: "/collaboration-rewards", label: "Collaboration Rewards", description: "Community achievements" },
      { href: "/book-collaboration", label: "Multi Author Coordination", description: "Collaborative writing projects and analytics" },
      { href: "/community-guide", label: "Community Guide", description: "Complete community engagement and collaboration documentation" }
    ]
  },
  {
    id: "family",
    title: "Family Plan",
    icon: UsersRound,
    items: [
      { href: "/family", label: "Family Dashboard", description: "Manage your family account and members" },
      { href: "/family/tutor", label: "AI Tutor", description: "AI educational tutor for children" }
    ]
  },
  {
    id: "marketplace",
    title: "Marketplace",
    icon: ShoppingBag,
    items: [
      { href: "/marketplace", label: "AI Content Marketplace", description: "Browse and purchase AI-generated content" },
      { href: "/marketplace/creator", label: "Creator Dashboard", description: "Sell your AI content and track earnings" }
    ]
  },
  {
    id: "vip",
    title: "VIP Lounge",
    icon: Crown,
    items: [
      { href: "/vip-lounge", label: "VIP Dashboard", description: "Platform Owner exclusive dashboard" },
      { href: "/nexus-one/select-traits", label: "Nexus-One Character Builder", description: "Advanced AI persona creation tool" },
      { href: "/email-broadcast", label: "Email Broadcast", description: "Send platform updates to users" },
      { href: "/user-management", label: "User Management", description: "Manage platform users" },
      { href: "/author-management", label: "Author Management", description: "Manage authors with performance analytics" },
      { href: "/database-monitoring", label: "Database Monitoring", description: "Database health and performance" },
      { href: "/ai-testing-zone", label: "AI Testing Zone", description: "Test AI providers and models" },
      { href: "/content-management", label: "Content Management", description: "Content moderation tools" },
      { href: "/platform-owner-analytics", label: "Platform Owner Analytics", description: "Advanced analytics with date filtering and CSV export" },
      { href: "/admin-distribution-queue", label: "KDP Manual Upload Queue", description: "Complete Amazon KDP submissions queued for manual upload" }
    ]
  },
  {
    id: "account",
    title: "Account", 
    icon: User,
    items: [
      { href: "/profile", label: "Profile", description: "Account settings" },
      { href: "/theme-settings", label: "Theme Color Settings", description: "User application settings" },
      { href: "/language-settings", label: "Language & Region", description: "Set your preferred display language" },
      { href: "/author-notification-settings", label: "Notification Settings", description: "Customize writing motivation alerts" },
      { href: "/tier-notification-settings", label: "Tier Notification Settings", description: "Per-tier notification preferences" },
      { href: "/referral-dashboard", label: "Referral Dashboard", description: "Track your referrals, rewards, and Founders tier points" },
      { href: "/onboarding-showcase", label: "Platform Showcase", description: "Interactive tour of all BookBridge features" },
      { href: "/platform-settings", label: "Platform Settings", description: "Platform Owner admin controls" },
      { href: "/enterprise-analytics", label: "Platform Analytics", description: "Platform Owner comprehensive platform metrics" },
      { href: "/founding-members", label: "Founding Members", description: "Platform Owner founding member roster" }
    ]
  }
];

export function DesktopSidebar() {
  const [location] = useLocation();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user } = useAuth();
  const publisherAccess = usePublisherAccess();
  const { currentTheme: theme, updateSettings } = useEnhancedTheme();
  
  // Check if current theme is a dark mode variant
  const isDarkMode = theme === 'blue-hour' || theme === 'dark' || theme === 'midnight';
  
  const toggleTheme = () => {
    // Toggle between light and blue-hour (the default dark theme)
    updateSettings({ baseTheme: isDarkMode ? 'light' : 'blue-hour', timeAdaptive: 'manual' });
  };

  // Initialize with all sections expanded for full functionality
  useEffect(() => {
    try {
      const saved = localStorage.getItem('desktop-nav-state');
      const collapsed = localStorage.getItem('sidebar-collapsed') === 'true';
      setIsCollapsed(collapsed);
      if (saved) {
        setExpanded(new Set(JSON.parse(saved)));
      } else {
        // Default: all sections collapsed for easier menu operation
        setExpanded(new Set());
      }
    } catch {
      // Fallback: all sections collapsed for easier menu operation
      setExpanded(new Set());
    }
  }, []);

  // Save state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('desktop-nav-state', JSON.stringify(Array.from(expanded)));
      localStorage.setItem('sidebar-collapsed', isCollapsed.toString());
    } catch {
      // Ignore storage errors
    }
  }, [expanded, isCollapsed]);

  const toggle = (sectionId: string) => {
    const newExpanded = new Set(expanded);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpanded(newExpanded);
  };

  const toggleSidebar = () => {
    const newCollapsed = !isCollapsed;
    setIsCollapsed(newCollapsed);
    
    // Dispatch custom event for immediate layout updates
    window.dispatchEvent(new CustomEvent('sidebar-toggle', { 
      detail: { collapsed: newCollapsed } 
    }));
  };

  return (
    <div className={`hidden lg:flex lg:flex-col fixed left-0 top-16 h-[calc(100vh-4rem)] glass-sidebar transition-all duration-300 z-30 ${
      isCollapsed ? 'w-16' : 'w-80'
    }`}>
      <div className={`flex-shrink-0 flex items-center justify-between border-b border-glass-border-light ${isCollapsed ? 'p-2' : 'p-4'}`}>
        {!isCollapsed && <span className="font-semibold">Navigation</span>}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="h-8 w-8 p-0"
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-600" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${isCollapsed ? '' : 'rotate-180'}`} />
          </Button>
        </div>
      </div>
      <ScrollArea className="flex-1 min-h-0">
        <div className={`space-y-1 ${isCollapsed ? 'p-2' : 'p-4'}`}>
          {DESKTOP_NAVIGATION_CONFIG.map((section) => {
            const IconComponent = section.icon;
            const isExpanded = expanded.has(section.id);
            const isActive = location === section.href;
            
            // Filter items based on user access with proper type casting
            const currentUser = user ? {
              id: user.id || '',
              email: user.email || '',
              subscriptionTier: user.subscriptionTier || undefined,
              isFoundingAuthor: user.isFoundingAuthor || undefined,
              isFoundingReader: user.isFoundingReader || undefined,
              lifetimeMembership: user.lifetimeMembership || undefined,
              foundingMemberNumber: user.foundingMemberNumber || undefined,
              platformRole: user.platformRole || undefined
            } as any : null;
            
            const accessibleItems = section.items?.filter(item => {
              if (section.id === "analytics" && !canShowAnalytics(user, item.href)) return false;
              if (!canShowFeature(user, item.href)) return false;
              if (item.href === '/publisher/dashboard') return publisherAccess;
              return hasAccess(currentUser, item.href);
            }) || [];
            const itemCount = accessibleItems.length;
            
            // Hide entire section if no items are accessible (except for direct link sections)
            if (section.items && accessibleItems.length === 0) {
              return null;
            }

            // Direct link sections (like Home)
            if (section.href) {
              return (
                <Link key={section.id} href={section.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={`w-full ${isCollapsed ? 'justify-center px-0' : 'justify-start px-4'} gap-3 ${isCollapsed ? 'h-10 w-10 mx-auto' : 'h-12'} rounded-lg transition-all duration-200 text-left ${
                      isActive 
                        ? "glass-button" 
                        : "glass-hover-effect"
                    }`}
                    title={isCollapsed ? section.title : undefined}
                  >
                    <IconComponent className={`h-5 w-5 ${isActive ? "text-blue-600 dark:text-blue-400" : ""}`} />
                    {!isCollapsed && <span className="font-medium text-left">{section.title}</span>}
                  </Button>
                </Link>
              );
            }

            // Expandable sections
            return (
              <div key={section.id} className="space-y-1">
                <Button
                  variant="ghost"
                  onClick={() => !isCollapsed && toggle(section.id)}
                  className={`w-full ${isCollapsed ? 'justify-center px-0 h-10 w-10 mx-auto' : 'justify-between px-4 h-12'} rounded-lg glass-hover-effect transition-all duration-200 text-left`}
                  title={isCollapsed ? section.title : undefined}
                >
                  <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
                    <IconComponent className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    {!isCollapsed && (
                      <>
                        <span className="font-medium text-left">{section.title}</span>
                        {itemCount > 0 && (
                          <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                            {itemCount}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  {!isCollapsed && (
                    <ChevronRight
                      className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                        isExpanded ? "rotate-90 text-gray-600 dark:text-gray-300" : ""
                      }`}
                    />
                  )}
                </Button>
                
                {!isCollapsed && (
                  <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isExpanded ? "max-h-[9999px] opacity-100" : "max-h-0 opacity-0"
                  }`}>
                    {accessibleItems.length > 0 && (
                      <div className="ml-9 space-y-1 pt-1 pb-2 border-l border-glass-border-light pl-4">
                      {accessibleItems.map((item) => {
                        const isItemActive = location === item.href;
                        const itemLocked = item.href === '/publisher/dashboard'
                          ? !publisherAccess
                          : isLocked(currentUser, item.href);
                        const upgradeInfo = getUpgradeInfo(item.href);
                        
                        return (
                          <div key={item.href} className="relative">
                            <Link href={itemLocked ? "#" : item.href}>
                              <Button
                                variant={isItemActive ? "secondary" : "ghost"}
                                size="sm"
                                disabled={itemLocked}
                                className={`w-full justify-start px-3 h-10 text-sm rounded-md transition-all duration-150 ${
                                  isItemActive 
                                    ? "glass-button" 
                                    : itemLocked
                                      ? "opacity-50 cursor-not-allowed"
                                      : "glass-hover-effect"
                                }`}
                                title={itemLocked && upgradeInfo ? `Upgrade to ${upgradeInfo.name} (${upgradeInfo.price}) to access this feature` : undefined}
                              >
                                <div className="flex items-center justify-between w-full">
                                  <div className="flex flex-col items-start">
                                    <span className="font-medium leading-tight">{featureLabel(item.href, item.label)}</span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
                                      {item.description}
                                    </span>
                                  </div>
                                  {itemLocked && (
                                    <Lock className="h-3 w-3 text-gray-400 ml-2" />
                                  )}
                                </div>
                              </Button>
                            </Link>
                          </div>
                        );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          
          {/* Feature summary for desktop - only show when not collapsed */}
          {!isCollapsed && (
            <div className="mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="text-left space-y-3">
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100 text-left">
                  Complete Platform Access
                </div>
                <div className="grid grid-cols-1 gap-2 text-xs">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-left">
                    <div className="font-medium text-gray-900 dark:text-gray-100 mb-1 text-left">Navigation Features</div>
                    <div className="text-gray-900 dark:text-gray-100 text-left">{DESKTOP_NAVIGATION_CONFIG.reduce((total, section) => total + (section.items?.length || 0), 1)} total features</div>
                    <div className="text-gray-900 dark:text-gray-100 text-left">{DESKTOP_NAVIGATION_CONFIG.length} main sections</div>
                    <div className="text-gray-900 dark:text-gray-100 text-left">Deployment-resistant architecture</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}