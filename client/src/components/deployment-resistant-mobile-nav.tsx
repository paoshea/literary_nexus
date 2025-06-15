import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Menu, 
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

// Complete deployment-resistant navigation - all 29 items across 7 sections
const NAVIGATION_CONFIG = [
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

export function DeploymentResistantMobileNav() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // Initialize with all sections expanded for better UX
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mobile-nav-state');
      if (saved) {
        setExpanded(new Set(JSON.parse(saved)));
      } else {
        // Default: expand all sections for full navigation access
        setExpanded(new Set(NAVIGATION_CONFIG.map(s => s.id)));
      }
    } catch {
      // Fallback: expand all sections
      setExpanded(new Set(NAVIGATION_CONFIG.map(s => s.id)));
    }
  }, []);

  // Save state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('mobile-nav-state', JSON.stringify(Array.from(expanded)));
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

  const closeMenu = () => setIsOpen(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="p-2">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0 flex flex-col h-full">
        <SheetHeader className="p-4 border-b flex-shrink-0">
          <SheetTitle className="flex items-center gap-2 text-left">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            BookBridge
          </SheetTitle>
        </SheetHeader>
        
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-1">
              {NAVIGATION_CONFIG.map((section) => {
                const IconComponent = section.icon;
                const isExpanded = expanded.has(section.id);
                const isActive = location === section.href;
                const itemCount = section.items?.length || 0;

                // Direct link sections (like Home)
                if (section.href) {
                  return (
                    <Link key={section.id} href={section.href} onClick={closeMenu}>
                      <Button
                        variant={isActive ? "secondary" : "ghost"}
                        className={`w-full justify-start gap-3 h-11 px-3 rounded-lg transition-all duration-200 ${
                          isActive 
                            ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800" 
                            : "hover:bg-gray-50 dark:hover:bg-gray-900"
                        }`}
                      >
                        <IconComponent className={`h-4 w-4 ${isActive ? "text-blue-600 dark:text-blue-400" : ""}`} />
                        <span className="font-medium text-sm">{section.title}</span>
                      </Button>
                    </Link>
                  );
                }

                // Expandable sections with enhanced UI
                return (
                  <div key={section.id} className="space-y-1">
                    <Button
                      variant="ghost"
                      onClick={() => toggle(section.id)}
                      className="w-full justify-between h-11 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-all duration-200"
                    >
                      <div className="flex items-center gap-3">
                        <IconComponent className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        <span className="font-medium text-sm">{section.title}</span>
                        {itemCount > 0 && (
                          <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded-full">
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
                      isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                    }`}>
                      {section.items && (
                        <div className="ml-7 space-y-0.5 pt-1 pb-2 border-l border-gray-200 dark:border-gray-700 pl-3">
                          {section.items.map((item) => {
                            const isItemActive = location === item.href;
                            return (
                              <Link key={item.href} href={item.href} onClick={closeMenu}>
                                <Button
                                  variant={isItemActive ? "secondary" : "ghost"}
                                  size="sm"
                                  className={`w-full justify-start px-3 h-9 text-sm rounded-md transition-all duration-150 ${
                                    isItemActive 
                                      ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800" 
                                      : "hover:bg-gray-50 dark:hover:bg-gray-900 text-gray-700 dark:text-gray-300"
                                  }`}
                                >
                                  <div className="flex flex-col items-start w-full">
                                    <span className="font-medium leading-tight">{item.label}</span>
                                    {item.description && (
                                      <span className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
                                        {item.description}
                                      </span>
                                    )}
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
              
              {/* Enhanced scroll indicator with feature count */}
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="text-center space-y-2">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Complete Navigation: {NAVIGATION_CONFIG.reduce((total, section) => total + (section.items?.length || 0), 1)} features across {NAVIGATION_CONFIG.length} sections
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-xs text-gray-400">
                    {NAVIGATION_CONFIG.map(section => (
                      <div key={section.id} className="flex justify-between">
                        <span>{section.title}:</span>
                        <span>{section.items?.length || 1}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                    Deployment-Resistant Architecture ✓
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}