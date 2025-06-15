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
  Home
} from "lucide-react";

// Same navigation structure as mobile for consistency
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
      { href: "/books", label: "Reader Dashboard", description: "Your reading workspace" },
      { href: "/book-clubs", label: "Book Clubs", description: "Join reading communities" },
      { href: "/mobile-reader", label: "Mobile Reader", description: "Read anywhere offline" },
      { href: "/reading-stats", label: "Reading Stats & Achievements", description: "Track reading progress" }
    ]
  },
  {
    id: "writing",
    title: "Writing", 
    icon: PenTool,
    items: [
      { href: "/author-books", label: "Create & Edit Books", description: "Write and manage your books" },
      { href: "/quote-books", label: "Quote Books", description: "Curate favorite quotes" },
      { href: "/ai-assistant", label: "AI Assistant", description: "AI-powered writing help" },
      { href: "/writing-goals", label: "Writing Goals", description: "Set and track targets" },
      { href: "/collaboration-hub", label: "Collaboration Hub", description: "Collaborate with others" },
      { href: "/writing-challenges", label: "Writing Challenges", description: "Join community challenges" },
      { href: "/author-gamification", label: "Author Achievements", description: "Writing milestones" }
    ]
  },
  {
    id: "publishing",
    title: "Publishing",
    icon: Store, 
    items: [
      { href: "/self-publishing-marketplace", label: "Self-Publishing Marketplace", description: "Publish and sell books" },
      { href: "/organizations", label: "Publisher Organizations", description: "Manage publishing orgs" },
      { href: "/revenue-analytics", label: "Revenue Analytics", description: "Track earnings" }
    ]
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: TrendingUp,
    items: [
      { href: "/reading-stats", label: "Reading Stats", description: "Personal reading metrics" },
      { href: "/author-analytics", label: "Author Analytics", description: "Writing performance data" },
      { href: "/author-gamification", label: "Author Achievements", description: "Writing achievement progress" },
      { href: "/analytics", label: "Analytics Dashboard", description: "Comprehensive insights" }
    ]
  },
  {
    id: "community",
    title: "Community",
    icon: Users,
    items: [
      { href: "/collaboration-hub", label: "Collaboration Hub", description: "Work together on projects" },
      { href: "/community", label: "Collaborative Collections", description: "Shared quote books" },
      { href: "/community-forum", label: "Forum", description: "Community discussions" },
      { href: "/collaboration-analytics", label: "Collaboration Analytics", description: "Team performance metrics" }
    ]
  },
  {
    id: "discover",
    title: "Discover",
    icon: Compass,
    items: [
      { href: "/featuring-now", label: "Featuring Now", description: "Current community highlights" },
      { href: "/coming-soon", label: "Coming Soon", description: "Upcoming platform features" }
    ]
  },
  {
    id: "account",
    title: "Account", 
    icon: User,
    items: [
      { href: "/profile", label: "Profile", description: "Personal account settings" },
      { href: "/platform-settings", label: "Platform Settings", description: "Admin platform controls" },
      { href: "/platform-owner-analytics", label: "Platform Analytics", description: "System-wide insights" },
      { href: "/founding-members", label: "Founding Members", description: "Member management" },
      { href: "/preferences", label: "Preferences", description: "User preferences" }
    ]
  }
];

export function DesktopSidebar() {
  const [location] = useLocation();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // Initialize with all sections expanded for full functionality
  useEffect(() => {
    try {
      const saved = localStorage.getItem('desktop-nav-state');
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
    } catch {
      // Ignore storage errors
    }
  }, [expanded]);

  const toggle = (sectionId: string) => {
    const newExpanded = new Set(expanded);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpanded(newExpanded);
  };

  return (
    <div className="hidden lg:block fixed left-0 top-16 w-80 h-[calc(100vh-4rem)] bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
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
                    className={`w-full justify-start gap-3 h-12 px-4 rounded-lg transition-all duration-200 ${
                      isActive 
                        ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800" 
                        : "hover:bg-gray-50 dark:hover:bg-gray-900"
                    }`}
                  >
                    <IconComponent className={`h-5 w-5 ${isActive ? "text-blue-600 dark:text-blue-400" : ""}`} />
                    <span className="font-medium">{section.title}</span>
                  </Button>
                </Link>
              );
            }

            // Expandable sections
            return (
              <div key={section.id} className="space-y-1">
                <Button
                  variant="ghost"
                  onClick={() => toggle(section.id)}
                  className="w-full justify-between h-12 px-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <IconComponent className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    <span className="font-medium">{section.title}</span>
                    {itemCount > 0 && (
                      <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                        {itemCount}
                      </span>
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