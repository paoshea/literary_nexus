// DEPLOYMENT VERSION: 2025-06-15-v4 - Safari mobile navigation fix
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { BookOpen, Search, Bell, User, Menu, X, ChevronDown, ChevronRight, Target, Sun, Moon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePublisherAccess } from "@/hooks/usePublisherAccess";
import { hasAccess, getUserTier, getUpgradeInfo, TIER_NAMES, TIER_COLORS, TIER_ICONS, TIER_MESSAGES } from "@/lib/subscription-utils";
import { canShowFeature, canShowAnalytics, featureLabel } from "@/lib/feature-availability";
import { Lock } from "lucide-react";
import { useEnhancedTheme } from "@/components/enhanced-theme-provider";

interface NavItem {
  path: string;
  label: string;
  desc: string;
  priority?: 'high' | 'normal';
}

interface NavSection {
  key: string;
  label: string;
  items: NavItem[];
}

export function UltraDeploymentSafeHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [forceRender, setForceRender] = useState(0);
  const [, setLocation] = useLocation(); // Proper wouter navigation
  const { user } = useAuth();
  const publisherAccess = usePublisherAccess();
  const { settings, updateSettings } = useEnhancedTheme();
  
  const toggleTheme = () => {
    const isDarkMode = settings.baseTheme === 'blue-hour' || settings.baseTheme === 'dark' || settings.baseTheme === 'midnight';
    const newTheme = isDarkMode ? 'light' : 'blue-hour';
    updateSettings({ baseTheme: newTheme });
  };
  
  const isDarkMode = settings.baseTheme === 'blue-hour' || settings.baseTheme === 'dark' || settings.baseTheme === 'midnight';
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    home: true,
    reading: false,
    writing: false,
    tools: false,
    'self-publishing': false,
    publishing: false,
    analytics: false,
    community: false,
    family: false,
    marketplace: false,
    vip: false,
    account: false
  });

  // Safari mobile cache invalidation
  useEffect(() => {
    const timestamp = Date.now();
    setForceRender(timestamp);
    
    // Safari-specific cache busting
    document.documentElement.setAttribute('data-cache-bust', timestamp.toString());
    document.documentElement.setAttribute('data-safari-force-update', '2025-06-15-v4');
    
    // Force layout recalculation for Safari
    document.body.style.transform = 'translateZ(0)';
    setTimeout(() => {
      document.body.style.transform = '';
    }, 100);
  }, []);

  // Safari-compatible navigation using wouter with cache-busting
  const navigateToPage = (url: string) => {
    setLocation(url);
    closeMobileMenu();
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);
  const toggleSection = (sectionKey: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  // FULL 12-SECTION NAVIGATION STRUCTURE - Desktop/Mobile Parity (85 items total)
  const navigationSections: NavSection[] = [
    {
      key: "home",
      label: "Home",
      items: [
        { path: "/", label: "Home", desc: "Dashboard overview" }
      ]
    },
    {
      key: "reading",
      label: "Reading",
      items: [
        { path: "/reader-dashboard", label: "Reader Dashboard", desc: "Reader workspace" },
        { path: "/books", label: "Library", desc: "Your books and reading" },
        { path: "/reader-gamification", label: "Reading Achievements", desc: "Goals and progress" },
        { path: "/reader-motivation", label: "Reader Motivation", desc: "Reading motivation and engagement" }
      ]
    },
    {
      key: "writing",
      label: "Writing",
      items: [
        { path: "/writer-dashboard", label: "Author's Library", desc: "Your writing workspace and book collection" },
        { path: "/author-dashboard", label: "Author Dashboard", desc: "Writing workspace" },
        { path: "/create-book", label: "Create Book", desc: "Start new book" },
        { path: "/author-books", label: "Book Editor", desc: "Edit existing books" },
        { path: "/quote-books", label: "Quote Books", desc: "Personal quote collections" },
        { path: "/photo-stories", label: "Photo Story Books", desc: "Multimedia content creation" },
        { path: "/writing-goals", label: "Writing Goals", desc: "Goal tracking" },
        { path: "/writing-challenges", label: "Writing Challenges", desc: "Community challenges" },
        { path: "/bullet-journal", label: "Bullet Journal", desc: "Writing organization" },
        { path: "/writer-motivation", label: "Writer Motivation", desc: "Writing motivation and inspiration" }
      ]
    },
    {
      key: "tools",
      label: "Tools",
      items: [
        { path: "/ai-assistant", label: "AI Writing Assistant", desc: "AI-powered writing help and content generation" },
        { path: "/voice-ai", label: "Voice AI", desc: "Text-to-speech, voice commands, and audiobook generation" },
        { path: "/ai-personalities", label: "AI Personalities", desc: "Create and manage AI persona characters" },
        { path: "/ai-book-generation", label: "AI Book Generation", desc: "Generate complete books with AI assistance" },
        { path: "/ai-editing-suggestions", label: "AI Editing", desc: "AI-powered editing recommendations" },
        { path: "/connect", label: "Connect", desc: "Direct messaging with authors, readers, and publishers" },
        { path: "/reading-timer", label: "Session Timer", desc: "Track reading and writing time and focus" },
        { path: "/tag-recommendations", label: "Tag Discovery", desc: "Find relevant tags for your content" },
        { path: "/tag-management", label: "Tag Management", desc: "Organize and manage content tags" },
        { path: "/tag-explorer", label: "Tag Explorer", desc: "Browse and discover content tags" },
        { path: "/mobile-reader", label: "Mobile Reader", desc: "PWA reading experience" },
        { path: "/multimedia-tools", label: "Media Tools", desc: "Professional media processing" },
        { path: "/cv-builder", label: "CV Builder", desc: "Create professional literary-focused CVs with LaTeX templates" },
        { path: "/marketing", label: "Marketing Automation", desc: "Email campaigns and reader engagement" },
        { path: "/custom-reporting-dashboard", label: "Custom Reporting", desc: "Advanced analytics and custom reports" },
        { path: "/data-export-center", label: "Data Export Centre", desc: "Export and analyze your platform data" },
        { path: "/repository", label: "Repository", desc: "Export, view, download, and email family book quotes" }
      ]
    },
    {
      key: "self-publishing",
      label: "Self-Publishing",
      items: [
        { path: "/self-publishing-marketplace", label: "Marketplace", desc: "Publish and sell books" },
        { path: "/book-submission", label: "Book Submission", desc: "Submit books for publishing" },
        { path: "/self-publishing-workflow", label: "Publishing Workflow", desc: "Automated publishing process with budget templates" },
        { path: "/subscription-management", label: "Billing & Subscription", desc: "Manage your plan, payments, and billing" },
        { path: "/payment-analytics", label: "Revenue Analytics", desc: "Track earnings and optimize revenue" },
        { path: "/advanced-payment", label: "Advanced Payment", desc: "Advanced payment processing options" },
        { path: "/docs/features/completed/monetization/SELF_PUBLISHER.md", label: "Self-Publisher Guide", desc: "Complete self-publisher business documentation" }
      ]
    },
    {
      key: "publishing",
      label: "Publishing",
      items: [
        { path: "/enhanced-publisher-dashboard", label: "Publishing Dashboard", desc: "Advanced publisher tools with Overview/Authors/Revenue/Submissions" },
        { path: "/publisher/dashboard", label: "Live Publisher Dashboard", desc: "Live KPIs, top authors, recent submissions, and revenue trends for your publishing organization" },
        { path: "/organization-dashboard", label: "Organization Management", desc: "Comprehensive organization management - teams, collaborative workflows, enterprise multi-tenant dashboard with white-label branding" },
        { path: "/subscription-management", label: "Billing & Subscription", desc: "Comprehensive billing management - plans, payments, usage, and revenue processing" },
        { path: "/payment-analytics", label: "Payment Analytics", desc: "Advanced revenue insights and optimization" },
        { path: "/docs/features/completed/monetization/PUBLISHER.md", label: "Publisher Guide", desc: "Complete publisher organizational documentation" }
      ]
    },
    {
      key: "analytics",
      label: "Analytics",
      items: [
        { path: "/achievements", label: "Achievements", desc: "Unlock milestones and track progress" },
        { path: "/reading-stats", label: "Reading Analytics", desc: "Reading progress tracking and insights" },
        { path: "/writing-analytics", label: "Writing Analytics", desc: "Author insights and writing metrics" },
        { path: "/revenue-analytics", label: "Self-Publishing Analytics", desc: "Sales performance and business insights" },
        { path: "/publisher-dashboard", label: "Publisher Analytics", desc: "Business analytics and insights" },
        { path: "/tag-intelligence-dashboard", label: "Tag Analysis", desc: "Comprehensive tag usage insights and trends" },
        { path: "/real-time-analytics", label: "Real-Time Analytics", desc: "Live platform performance metrics" },
        { path: "/predictive-analytics", label: "Predictive Analytics", desc: "AI-powered forecasting and trends" },
        { path: "/collaboration-analytics", label: "Collaboration Analytics", desc: "Community engagement and collaboration metrics" },
        { path: "/prediction-reports", label: "Predictive Reports", desc: "Detailed ML prediction analysis with confidence scoring" },
        { path: "/writing-productivity", label: "Writing Productivity", desc: "Track writing productivity metrics" }
      ]
    },
    {
      key: "community",
      label: "Community",
      items: [
        { path: "/collaboration-hub", label: "Collaboration Hub", desc: "Work together on projects" },
        { path: "/community", label: "Collaborative Collections", desc: "Family Book access" },
        { path: "/community-forum", label: "Forum", desc: "Community discussions" },
        { path: "/book-clubs", label: "Book Clubs", desc: "Community reading groups" },
        { path: "/live-sessions", label: "Live Sessions", desc: "Real-time events" },
        { path: "/collaboration-leaderboard", label: "Collaboration Leaderboard", desc: "Top collaborators and rankings" },
        { path: "/collaboration-sessions", label: "Active Sessions", desc: "View and join collaboration sessions" },
        { path: "/real-time-collaboration", label: "Real-Time Collaboration", desc: "Live collaborative editing" },
        { path: "/collaboration-rewards", label: "Collaboration Rewards", desc: "Community achievements" },
        { path: "/book-collaboration", label: "Multi Author Coordination", desc: "Collaborative writing projects and analytics" },
        { path: "/community-guide", label: "Community Guide", desc: "Complete community engagement and collaboration documentation" }
      ]
    },
    {
      key: "family",
      label: "Family Plan",
      items: [
        { path: "/family", label: "Family Dashboard", desc: "Manage your family account and members" },
        { path: "/family/tutor", label: "AI Tutor", desc: "AI educational tutor for children" }
      ]
    },
    {
      key: "marketplace",
      label: "Marketplace",
      items: [
        { path: "/marketplace", label: "AI Content Marketplace", desc: "Browse and purchase AI-generated content" },
        { path: "/marketplace/creator", label: "Creator Dashboard", desc: "Sell your AI content and track earnings" }
      ]
    },
    {
      key: "vip",
      label: "VIP Lounge",
      items: [
        { path: "/vip-lounge", label: "VIP Dashboard", desc: "Platform Owner exclusive dashboard" },
        { path: "/nexus-one/select-traits", label: "Nexus-One Character Builder", desc: "Advanced AI persona creation tool" },
        { path: "/email-broadcast", label: "Email Broadcast", desc: "Send platform updates to users" },
        { path: "/user-management", label: "User Management", desc: "Manage platform users" },
        { path: "/author-management", label: "Author Management", desc: "Manage authors with performance analytics" },
        { path: "/database-monitoring", label: "Database Monitoring", desc: "Database health and performance" },
        { path: "/ai-testing-zone", label: "AI Testing Zone", desc: "Test AI providers and models" },
        { path: "/content-management", label: "Content Management", desc: "Content moderation tools" },
        { path: "/platform-owner-analytics", label: "Platform Owner Analytics", desc: "Advanced analytics with date filtering and CSV export" }
      ]
    },
    {
      key: "account",
      label: "Account",
      items: [
        { path: "/profile", label: "Profile", desc: "Account settings" },
        { path: "/theme-settings", label: "Theme Color Settings", desc: "User application settings" },
        { path: "/author-notification-settings", label: "Notification Settings", desc: "Customize writing motivation alerts" },
        { path: "/platform-settings", label: "Platform Settings", desc: "Platform Owner admin controls" },
        { path: "/enterprise-analytics", label: "Platform Analytics", desc: "Platform Owner comprehensive platform metrics" },
        { path: "/founding-members", label: "Founding Members", desc: "Platform Owner founding member roster" }
      ]
    }
  ];

  const coreNavItems = [
    { path: "/", label: "Home", desc: "Dashboard overview" },
    // Reading Section (4 items)
    { path: "/books", label: "Library & Reading", desc: "Your books and reading" },
    { path: "/mobile-reader", label: "Mobile Reader", desc: "PWA reading experience" },
    { path: "/reader-gamification", label: "Reading Achievements", desc: "Goals and progress" },
    { path: "/book-clubs", label: "Book Clubs", desc: "Community reading" },
    // Writing Section (7 items) 
    { path: "/writer-dashboard", label: "Author's Library", desc: "Your writing workspace and book collection" },
    { path: "/author-books", label: "Create & Edit Books", desc: "Write and manage books" },
    { path: "/quote-books", label: "Quote Collections", desc: "Personal quote books" },
    { path: "/new-book", label: "New Book", desc: "Start writing" },
    { path: "/author-writing-progress", label: "Writing Progress", desc: "Track goals, milestones & notifications" },
    { path: "/author-gamification", label: "Author Achievements", desc: "Writing progress" },
    { path: "/ai-assistant", label: "AI Assistant", desc: "Writing help" },
    { path: "/writing-analytics", label: "Writing Analytics", desc: "Author insights" },
    // Publishing Section (3 items)
    { path: "/self-publishing-marketplace", label: "Marketplace", desc: "Publish and sell" },
    { path: "/publisher-organizations", label: "Organizations", desc: "Publisher management" },
    { path: "/submissions", label: "Submissions", desc: "Manuscript submissions" },
    // Analytics Section (6 items)
    { path: "/reading-stats", label: "Reading Stats", desc: "Personal analytics" },
    { path: "/writing-analytics", label: "Writing Analytics", desc: "Author insights" },
    { path: "/tag-management", label: "Tag Management", desc: "Organize and manage content tags" },
    { path: "/collaboration-analytics", label: "Collaboration Analytics", desc: "Team metrics" },

    // Community Section (4 items)
    { path: "/collaboration-hub", label: "Collaboration Hub", desc: "Work together" },
    { path: "/community", label: "Collaborative Collections", desc: "Family Book access" },
    { path: "/community-forum", label: "Forum", desc: "Community discussions" },
    { path: "/live-sessions", label: "Live Sessions", desc: "Real-time events" },
    // Discover Section (2 items)
    { path: "/featuring-now", label: "Featuring Now", desc: "Current highlights" },
    { path: "/discover", label: "Discover", desc: "Browse books, authors & clubs" },
    // Account Section (7 items)
    { path: "/profile", label: "Profile", desc: "Account settings" },
    { path: "/subscription-management", label: "Billing & Subscription", desc: "Comprehensive billing management" },
    { path: "/vip-lounge", label: "VIP Lounge", desc: "Platform Owner exclusive features" },
    { path: "/platform-settings", label: "Platform Settings", desc: "Admin controls" },

    { path: "/founding-members", label: "Founding Members", desc: "Member management" },
    { path: "/notifications", label: "Notifications", desc: "Activity updates" },
    { path: "/email-templates", label: "Email Templates", desc: "Notification template management" }
  ];

  return (
    <>
      {/* Enhanced Glassmorphic Header */}
      <header 
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-gradient-to-r from-slate-900/95 via-blue-900/90 to-purple-900/85 border-b border-slate-700/50 shadow-2xl" 
        data-deployment-version="2025-06-30-glassmorphic-v1"
        data-force-render={forceRender}
        key={`header-${forceRender}`}
      >
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo - Direct navigation */}
          <div 
            onClick={() => {
              console.log('🏠 Navigating to home page...');
              navigateToPage("/");
            }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white text-lg" />
            </div>
            <span className="text-xl font-serif font-bold text-white drop-shadow-lg">BookBridge</span>
          </div>

          {/* Authentication Buttons - Sign In/Sign Out */}
          <div className="flex items-center space-x-2">
            {user ? (
              <button 
                onClick={() => {
                  console.log('🚪 Logging out from header...');
                  window.location.href = "/api/logout";
                }}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-xs font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-red-600/20 hover:text-red-300 h-8 px-3 py-1 text-red-300 border border-red-400/50 bg-red-600/10 backdrop-blur-sm"
                title="Sign Out"
              >
                SIGN OUT
              </button>
            ) : (
              <>
                <button 
                  onClick={() => navigateToPage("/auth/login")}
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-xs font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-blue-600/20 hover:text-blue-600 dark:hover:text-blue-300 h-8 px-3 py-1 text-gray-900 dark:text-blue-300 border border-gray-300 dark:border-blue-400/50 bg-white/90 dark:bg-blue-600/10 backdrop-blur-sm"
                  title="Sign In"
                >
                  SIGN IN
                </button>
                <button 
                  onClick={() => navigateToPage("/auth/register")}
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-xs font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-green-600/20 hover:text-green-600 dark:hover:text-green-300 h-8 px-3 py-1 text-gray-900 dark:text-green-300 border border-gray-300 dark:border-green-400/50 bg-white/90 dark:bg-green-600/10 backdrop-blur-sm"
                  title="Sign Up"
                >
                  SIGN UP
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Quick Access Bar - Below Header */}
      <div 
        className="fixed top-16 left-0 right-0 z-40 lg:hidden backdrop-blur-md bg-slate-800/90 border-b border-slate-600/50"
        data-deployment-version="2025-06-30-glassmorphic-v1"
      >
        <div className="flex items-center justify-between px-4 py-2">
          {/* Enhanced Menu Button - More Visible */}
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('📱 Toggle mobile menu:', !isMobileMenuOpen);
              toggleMobileMenu();
            }}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-bold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-blue-200 hover:text-blue-800 hover:scale-105 h-12 w-12 bg-blue-600 text-white border-2 border-blue-700 shadow-lg"
            title={isMobileMenuOpen ? "Close Menu" : "Open Menu"}
            type="button"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          {/* Reader-Focused Quick Access - Center */}
          <div className="flex items-center space-x-2 flex-1 justify-center">
            <button 
              onClick={() => navigateToPage("/reading-now")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-green-600 hover:text-white hover:scale-105 h-10 px-4 bg-green-500 text-white border border-green-600 shadow-md"
              title="Continue Reading Your Current Book"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Reading Now
            </button>
            <button 
              onClick={() => navigateToPage("/reading-stats")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-blue-600 hover:text-white hover:scale-105 h-10 px-3 bg-blue-500 text-white border border-blue-600 shadow-md"
              title="View Reading Goals & Streaks"
            >
              <Target className="h-4 w-4 mr-1" />
              Goals
            </button>
          </div>

          {/* Quick Access Buttons - Right Side */}
          <div className="flex items-center space-x-2">
            <button 
              onClick={toggleTheme}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 h-8 w-8 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button 
              onClick={() => navigateToPage("/search")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-gray-100 hover:text-gray-600 h-8 w-8 bg-gray-50 text-gray-600 border border-gray-200"
              title="Search"
            >
              <Search className="h-4 w-4" />
            </button>
            <button 
              onClick={() => navigateToPage("/notifications")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-gray-100 hover:text-gray-600 h-8 w-8 bg-gray-50 text-gray-600 border border-gray-200"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
            </button>
            <button 
              onClick={() => navigateToPage("/profile")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-gray-100 hover:text-gray-600 h-8 w-8 bg-gray-50 text-gray-600 border border-gray-200"
              title="Profile"
            >
              <User className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay - Fixed visibility with higher z-index */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-[60] lg:hidden" 
          data-deployment-version="2025-06-25-mobile-v1"
          key={`mobile-menu-${forceRender}`}
        >
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={closeMobileMenu}></div>
          <div className="fixed left-0 top-0 h-full w-[320px] bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto border-r border-gray-200 dark:border-gray-700 pt-28">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Navigation</h2>
              <button 
                onClick={closeMobileMenu} 
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors text-gray-900 dark:text-gray-100"
                title="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 space-y-1 max-h-[80vh] overflow-y-auto" data-menu-timestamp={forceRender}>
              {navigationSections.filter(section => section.items.some(item => canShowFeature(user, item.path))).map((section) => (
                <div key={`${section.key}-${forceRender}`} className="border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section.key)}
                    className="w-full flex items-center justify-between p-3 text-left font-medium text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    data-section={section.key}
                    data-cache-version="2025-06-15-v3"
                  >
                    <span className="text-sm font-semibold">{section.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
                        {section.items.length}
                      </span>
                      {expandedSections[section.key] ? (
                        <ChevronDown className="h-4 w-4 text-gray-600 dark:text-gray-200" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-gray-600 dark:text-gray-200" />
                      )}
                    </div>
                  </button>
                  
                  {/* Section Items */}
                  {expandedSections[section.key] && (
                    <div className="ml-4 space-y-1">
                      {section.items
                        .filter((item) => canShowFeature(user, item.path) && (section.key !== "analytics" || canShowAnalytics(user, item.path)) && (item.path !== '/publisher/dashboard' || publisherAccess))
                        .map((item, itemIndex) => {
                        const hasAccessToFeature = item.path === '/publisher/dashboard'
                          ? publisherAccess
                          : hasAccess(user as any, item.path);
                        const upgradeInfo = getUpgradeInfo(item.path);
                        const userTier = getUserTier(user as any);

                        return (
                          <button
                            key={`${item.path}-${forceRender}-${itemIndex}`}
                            onClick={() => {
                              if (hasAccessToFeature) {
                                closeMobileMenu();
                                setLocation(item.path);
                              } else if (upgradeInfo) {
                                const message = `This feature requires ${upgradeInfo.name} subscription (${upgradeInfo.price}). Would you like to upgrade?`;
                                if (confirm(message)) {
                                  closeMobileMenu();
                                  setLocation('/subscription');
                                }
                              }
                            }}
                            className={`w-full text-left p-2 rounded-md transition-colors group ${
                              hasAccessToFeature 
                                ? item.priority === 'high' 
                                  ? 'hover:bg-blue-50 dark:hover:bg-blue-900/30 bg-blue-25 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700' 
                                  : 'hover:bg-gray-50 dark:hover:bg-gray-800' 
                                : 'opacity-50 cursor-not-allowed'
                            }`}
                            data-nav-item={item.path}
                            data-cache-version="2025-06-15-v3"
                            disabled={!hasAccessToFeature}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                {!hasAccessToFeature && <Lock className="w-3 h-3 text-gray-400" />}
                                <div className={`text-sm font-medium ${
                                  hasAccessToFeature 
                                    ? item.priority === 'high'
                                      ? 'text-blue-700 dark:text-blue-200 group-hover:text-blue-900 dark:group-hover:text-blue-100'
                                      : 'text-gray-700 dark:text-gray-100 group-hover:text-gray-900 dark:group-hover:text-white' 
                                    : 'text-gray-400'
                                }`}>
                                  {featureLabel(item.path, item.label)}
                                </div>
                                {item.priority === 'high' && hasAccessToFeature && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200">
                                    ⭐
                                  </span>
                                )}
                              </div>
                              {!hasAccessToFeature && upgradeInfo && (
                                <span className="text-xs text-blue-600 font-medium">
                                  {upgradeInfo.name}
                                </span>
                              )}
                            </div>
                            <div className={`text-xs mt-0.5 ${
                              item.priority === 'high' && hasAccessToFeature
                                ? 'text-blue-600 dark:text-blue-300 font-medium'
                                : 'text-gray-600 dark:text-gray-200'
                            }`}>
                              {item.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
              
              {/* Sign Out Button - Below Account Section */}
              <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4">
                <button
                  onClick={() => {
                    closeMobileMenu();
                    window.location.href = "/api/logout";
                  }}
                  className="w-full flex items-center gap-3 p-3 text-left font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                  data-cache-version="2025-06-15-v3"
                >
                  <X className="h-4 w-4" />
                  <div>
                    <div className="text-sm font-medium">Sign Out</div>
                    <div className="text-xs text-red-500">End your session</div>
                  </div>
                </button>
              </div>
              
              {/* Enhanced Tier Status with Colors and Messages */}
              <div className="text-xs text-center py-3 border-t border-gray-200 dark:border-gray-700 mt-4">
                {(() => {
                  const currentTier = getUserTier(user as any);
                  
                  // Platform Owner takes precedence over founding member status
                  if (currentTier === 'platform_owner') {
                    const tierColors = TIER_COLORS[currentTier];
                    const tierIcon = TIER_ICONS[currentTier];
                    const tierMessage = TIER_MESSAGES[currentTier];
                    
                    return (
                      <div className="space-y-2">
                        <div className={`font-medium ${tierColors.textClass} flex items-center justify-center gap-2`}>
                          <span className="text-lg">{tierIcon}</span>
                          <span>{tierMessage.title}</span>
                        </div>
                        <div className={`text-xs ${tierColors.textClass} ${tierColors.bgClass} px-3 py-1 rounded-full`}>
                          {tierMessage.subtitle}
                        </div>
                        <div className={`${tierColors.textClass} font-medium text-xs`}>
                          {tierMessage.appreciation}
                        </div>
                      </div>
                    );
                  }
                  
                  // Founding members (non-platform owners)
                  if ((user?.isFoundingAuthor || user?.isFoundingReader) && user?.lifetimeMembership) {
                    return (
                      <div className="space-y-2">
                        <div className="font-medium text-purple-600 dark:text-purple-400 flex items-center justify-center gap-2">
                          <span className="text-lg">🌟</span>
                          <span>FOUNDING MEMBER</span>
                        </div>
                        <div className="text-xs text-purple-500 bg-purple-50 dark:bg-purple-950/20 px-3 py-1 rounded-full">
                          Lifetime Publisher Access
                        </div>
                        <div className="text-purple-600 font-medium text-xs">
                          Thank you for being a founding member! 🚀
                        </div>
                      </div>
                    );
                  }
                  
                  // Regular tier users
                  const tierColors = TIER_COLORS[currentTier];
                  const tierIcon = TIER_ICONS[currentTier];
                  const tierMessage = TIER_MESSAGES[currentTier];
                  
                  return (
                    <div className="space-y-2">
                      <div className={`font-medium ${tierColors.textClass} flex items-center justify-center gap-2`}>
                        <span className="text-lg">{tierIcon}</span>
                        <span>{tierMessage.title}</span>
                      </div>
                      <div className={`text-xs ${tierColors.textClass} ${tierColors.bgClass} px-3 py-1 rounded-full`}>
                        {tierMessage.subtitle}
                      </div>
                      <div className={`${tierColors.textClass} font-medium text-xs`}>
                        {tierMessage.appreciation}
                      </div>
                    </div>
                  );
                })()}
                
                {user && getUserTier(user as any) === 'free' && !(user?.isFoundingAuthor || user?.isFoundingReader) && (
                  <button
                    onClick={() => {
                      closeMobileMenu();
                      setLocation('/subscription');
                    }}
                    className="mt-2 text-blue-600 hover:text-blue-800 font-medium text-xs bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-full transition-colors"
                  >
                    Upgrade to unlock more features →
                  </button>
                )}
                
                <div className="mt-2 text-left text-xs bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                  <div className="font-medium text-gray-900 dark:text-gray-100 mb-1">Complete Platform Access</div>
                  <div className="font-medium text-gray-900 dark:text-gray-100 mb-1">Navigation Features</div>
                  <div className="text-gray-900 dark:text-gray-100">{navigationSections.reduce((total, section) => total + section.items.length, 0)} total features</div>
                  <div className="text-gray-900 dark:text-gray-100">{navigationSections.length} main sections</div>
                  <div className="text-gray-900 dark:text-gray-100">Deployment-resistant architecture</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}