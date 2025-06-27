import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  BookOpen, 
  PenTool, 
  Store, 
  TrendingUp, 
  Users, 
  Compass, 
  User,
  ChevronRight,
  Home,
  FileText
} from "lucide-react";

// Identical navigation structure to mobile menu for consistency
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
      { href: "/books", label: "Library & Reading", description: "Your books and reading" },
      { href: "/mobile-reader", label: "Mobile Reader", description: "PWA reading experience" },
      { href: "/reader-gamification", label: "Reading Achievements", description: "Goals and progress" },
      { href: "/book-clubs", label: "Book Clubs", description: "Community reading" }
    ]
  },
  {
    id: "writing",
    title: "Writing", 
    icon: PenTool,
    items: [
      { href: "/writer-dashboard", label: "Your Library & Writing Experience", description: "Writing dashboard and library overview" },
      { href: "/author-books", label: "Create & Edit Books", description: "Write and manage books" },
      { href: "/bullet-journal", label: "Bullet Journal", description: "Daily journal, goals, and AI prompts" },
      { href: "/new-book", label: "New Book", description: "Start writing" },
      { href: "/quote-books", label: "Quote Collections", description: "Personal quote books" },
      { href: "/photo-stories", label: "Photo Story Books", description: "Multimedia content with collaboration" },
      { href: "/author-writing-progress", label: "Writing Progress", description: "Track goals, milestones & notifications" },
      { href: "/author-notification-settings", label: "Notification Settings", description: "Customize writing motivation alerts" },
      { href: "/author-gamification", label: "Author Achievements", description: "Writing progress" },
      { href: "/ai-assistant", label: "AI Assistant", description: "Writing help" }
    ]
  },
  {
    id: "self-publishing",
    title: "Self-Publishing",
    icon: Store, 
    items: [
      { href: "/self-publishing-marketplace", label: "Self-Publishing Marketplace", description: "Publish and sell your books" },
      { href: "/sales-analytics", label: "Sales Analytics", description: "Revenue tracking and performance" },
      { href: "/author-management", label: "Author Hub", description: "Publishing business management" },
      { href: "/publisher-dashboard", label: "Publisher Dashboard", description: "Business analytics and insights" },
      { href: "/submissions", label: "Submissions", description: "Manuscript submission system" }
    ]
  },
  {
    id: "publishing",
    title: "Publishing",
    icon: FileText,
    items: [
      { href: "/organizational-command", label: "Organizational Command", description: "Enterprise publishing management" },
      { href: "/enterprise-analytics", label: "Enterprise Analytics", description: "Advanced business intelligence" },
      { href: "/publisher-marketplace", label: "Publisher Marketplace", description: "Enterprise publishing operations" },
      { href: "/publisher-organizations", label: "Publisher Organizations", description: "Publisher management" }
    ]
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: TrendingUp,
    items: [
      { href: "/reading-stats", label: "Reading Stats", description: "Personal analytics" },
      { href: "/writing-analytics", label: "Writing Analytics", description: "Track writing progress and insights" },
      { href: "/tag-analysis", label: "Tag Analysis", description: "Comprehensive tag usage insights and trends" },
      { href: "/tag-explorer", label: "Tag Explorer", description: "Browse and discover tags across content" },
      { href: "/real-time-analytics", label: "Real-Time Analytics", description: "AI-powered live analytics with ML insights" },
      { href: "/predictive-analytics", label: "Predictive Analytics", description: "AI-powered forecasting" },
      { href: "/prediction-reports", label: "Reports", description: "Detailed prediction analytics" },
      { href: "/data-export-center", label: "Data Export Center", description: "Export analytics and reports" },
      { href: "/custom-reporting-dashboard", label: "Custom Reporting", description: "Visual report builder" },
      { href: "/collaboration-analytics", label: "Collaboration Analytics", description: "Team metrics" },

    ]
  },
  {
    id: "community",
    title: "Community",
    icon: Users,
    items: [
      { href: "/collaboration-hub", label: "Collaboration Hub", description: "Work together" },
      { href: "/community", label: "Collaborative Collections", description: "Family Book access" },
      { href: "/community-forum", label: "Forum", description: "Community discussions" },
      { href: "/live-sessions", label: "Live Sessions", description: "Real-time events" }
    ]
  },
  {
    id: "discover",
    title: "Discover",
    icon: Compass,
    items: [
      { href: "/featuring-now", label: "Featuring Now", description: "Current highlights" },
      { href: "/coming-soon", label: "Coming Soon", description: "Future features" }
    ]
  },
  {
    id: "vip",
    title: "VIP Lounge",
    icon: FileText,
    items: [
      { href: "/vip-lounge", label: "VIP Dashboard", description: "Platform Owner exclusive dashboard" },
      { href: "/email-broadcast", label: "Email Broadcast", description: "Send platform updates to users" },
      { href: "/platform-owner-analytics", label: "Admin Analytics", description: "Platform administration metrics" },
      { href: "/user-management", label: "User Management", description: "Manage platform users" }
    ]
  },
  {
    id: "account",
    title: "Account", 
    icon: User,
    items: [
      { href: "/profile", label: "Profile", description: "Account settings" },
      { href: "/theme-settings", label: "Theme Customization", description: "Personalized themes and colors" },
      { href: "/payment-management", label: "Payment Management", description: "Billing & subscriptions" },
      { href: "/platform-settings", label: "Platform Settings", description: "Admin controls" },
      { href: "/founding-members", label: "Founding Members", description: "Member management" },
      { href: "/notifications", label: "Notifications", description: "Activity updates" },
      { href: "/email-templates", label: "Email Templates", description: "Notification template management" }
    ]
  }
];

export function DesktopSidebar() {
  const [location] = useLocation();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Initialize with all sections expanded for full functionality
  useEffect(() => {
    try {
      const saved = localStorage.getItem('desktop-nav-state');
      const collapsed = localStorage.getItem('sidebar-collapsed') === 'true';
      setIsCollapsed(collapsed);
      if (saved) {
        setExpanded(new Set(JSON.parse(saved)));
      } else {
        // Default: expand all sections for complete feature access
        setExpanded(new Set(DESKTOP_NAVIGATION_CONFIG.map(s => s.id)));
      }
    } catch {
      // Fallback: expand all sections
      setExpanded(new Set(DESKTOP_NAVIGATION_CONFIG.map(s => s.id)));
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
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className={`hidden lg:block fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-80'
    }`}>
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        {!isCollapsed && <span className="font-semibold text-gray-900 dark:text-gray-100">Navigation</span>}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className="h-8 w-8 p-0"
        >
          <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${isCollapsed ? '' : 'rotate-180'}`} />
        </Button>
      </div>
      <ScrollArea className="h-full">
        <div className="p-4 space-y-1">
          {DESKTOP_NAVIGATION_CONFIG.map((section) => {
            const IconComponent = section.icon;
            const isExpanded = expanded.has(section.id);
            const isActive = location === section.href;
            const itemCount = section.items?.length || 0;

            // Direct link sections (like Home)
            if (section.href) {
              return (
                <Link key={section.id} href={section.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={`w-full ${isCollapsed ? 'justify-center' : 'justify-start'} gap-3 h-12 px-4 rounded-lg transition-all duration-200 ${
                      isActive 
                        ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800" 
                        : "hover:bg-gray-50 dark:hover:bg-gray-900"
                    }`}
                    title={isCollapsed ? section.title : undefined}
                  >
                    <IconComponent className={`h-5 w-5 ${isActive ? "text-blue-600 dark:text-blue-400" : ""}`} />
                    {!isCollapsed && <span className="font-medium">{section.title}</span>}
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
                  className={`w-full ${isCollapsed ? 'justify-center' : 'justify-between'} h-12 px-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-all duration-200`}
                  title={isCollapsed ? section.title : undefined}
                >
                  <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
                    <IconComponent className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    {!isCollapsed && (
                      <>
                        <span className="font-medium">{section.title}</span>
                        {itemCount > 0 && (
                          <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                            {itemCount}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                      isExpanded ? "rotate-90 text-gray-600 dark:text-gray-300" : ""
                    }`}
                  />
                </Button>
                
                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isExpanded ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                }`}>
                  {section.items && (
                    <div className="ml-9 space-y-1 pt-1 pb-2 border-l border-gray-200 dark:border-gray-700 pl-4">
                      {section.items.map((item) => {
                        const isItemActive = location === item.href;
                        return (
                          <Link key={item.href} href={item.href}>
                            <Button
                              variant={isItemActive ? "secondary" : "ghost"}
                              size="sm"
                              className={`w-full justify-start px-3 h-10 text-sm rounded-md transition-all duration-150 ${
                                isItemActive 
                                  ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800" 
                                  : "hover:bg-gray-50 dark:hover:bg-gray-900 text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              <div className="flex flex-col items-start w-full">
                                <span className="font-medium leading-tight">{item.label}</span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
                                  {item.description}
                                </span>
                              </div>
                            </Button>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          
          {/* Feature summary for desktop */}
          <div className="mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center space-y-3">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Complete Platform Access
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs text-gray-500 dark:text-gray-400">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                  <div className="font-medium text-gray-700 dark:text-gray-300 mb-1">Navigation Features</div>
                  <div>{DESKTOP_NAVIGATION_CONFIG.reduce((total, section) => total + (section.items?.length || 0), 1)} total features</div>
                  <div>{DESKTOP_NAVIGATION_CONFIG.length} main sections</div>
                  <div>Deployment-resistant architecture</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}