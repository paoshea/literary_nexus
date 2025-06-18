import { useState, useEffect } from "react";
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
  Home,
  X
} from "lucide-react";

// Deployment-resistant navigation - pure HTML anchor tags only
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
      { href: "/revenue-analytics", label: "Revenue Analytics", description: "Track earnings" },
      { href: "/organizations", label: "Publisher Organizations", description: "Manage publishing groups" }
    ]
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: TrendingUp,
    items: [
      { href: "/reading-stats", label: "Reading Stats & Achievements", description: "Personal reading metrics" },
      { href: "/author-analytics", label: "Author Analytics", description: "Writing performance insights" },
      { href: "/author-gamification", label: "Author Achievements", description: "Writing milestone tracking" },
      { href: "/collaboration-analytics", label: "Collaboration Analytics", description: "Community engagement metrics" }
    ]
  },
  {
    id: "community",
    title: "Community",
    icon: Users,
    items: [
      { href: "/collaboration-hub", label: "Collaboration Hub", description: "Community projects" },
      { href: "/community", label: "Collaborative Collections", description: "Shared quote books" },
      { href: "/community-forum", label: "Forum", description: "Discussion boards" },
      { href: "/live-sessions", label: "Live Sessions", description: "Virtual events" }
    ]
  },
  {
    id: "discover",
    title: "Discover",
    icon: Compass,
    items: [
      { href: "/featuring-now", label: "Featuring Now", description: "Current highlights" },
      { href: "/coming-soon", label: "Coming Soon", description: "Upcoming features" }
    ]
  },
  {
    id: "account",
    title: "Account",
    icon: User,
    items: [
      { href: "/profile", label: "Profile", description: "Personal settings" },
      { href: "/platform-settings", label: "Platform Settings", description: "Admin controls" },
      { href: "/platform-owner-analytics", label: "Platform Analytics", description: "System-wide insights" },
      { href: "/founding-members", label: "Founding Members", description: "Member management" },
      { href: "/settings", label: "Preferences", description: "User preferences" }
    ]
  }
];

export function DeploymentSafeMobileNav() {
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
        <Button variant="ghost" size="sm" className="p-1 h-9 w-9">
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0">
        <SheetHeader className="px-4 py-3 border-b">
          <SheetTitle className="text-left text-lg font-semibold">Navigation</SheetTitle>
        </SheetHeader>
        
        <ScrollArea className="h-[calc(100vh-80px)] px-4 py-4">
          <div className="space-y-3">
            {NAVIGATION_CONFIG.map((section) => {
              const IconComponent = section.icon;
              const itemCount = section.items?.length || 0;

              // Direct link sections (like Home)
              if (section.href) {
                return (
                  <a key={section.id} href={section.href} onClick={closeMenu}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3 h-11 px-3 rounded-lg transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-900"
                    >
                      <IconComponent className="h-4 w-4" />
                      <span className="font-medium text-sm">{section.title}</span>
                    </Button>
                  </a>
                );
              }

              // Expandable sections with enhanced UI
              return (
                <div key={section.id} className="space-y-1">
                  <Button
                    variant="ghost"
                    onClick={() => toggle(section.id)}
                    className={`w-full justify-between h-11 px-3 rounded-lg transition-all duration-200 ${
                      expanded.has(section.id) 
                        ? "bg-gray-50 dark:bg-gray-900" 
                        : "hover:bg-gray-50 dark:hover:bg-gray-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent className="h-4 w-4" />
                      <span className="font-medium text-sm">{section.title}</span>
                      <span className="text-xs bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full">
                        {itemCount}
                      </span>
                    </div>
                    <ChevronRight 
                      className={`h-3 w-3 transition-transform duration-200 ${
                        expanded.has(section.id) ? "rotate-90" : ""
                      }`} 
                    />
                  </Button>
                  
                  {expanded.has(section.id) && section.items && (
                    <div className="ml-7 space-y-1 border-l-2 border-gray-100 dark:border-gray-800 pl-3">
                      {section.items.map((item) => (
                        <a key={item.href} href={item.href} onClick={closeMenu}>
                          <Button
                            variant="ghost"
                            className="w-full justify-start h-9 px-2 text-xs rounded-md transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-900"
                          >
                            <div className="text-left">
                              <div className="font-medium text-gray-900 dark:text-gray-100">
                                {item.label}
                              </div>
                              <div className="text-gray-500 dark:text-gray-400 text-[10px] leading-3">
                                {item.description}
                              </div>
                            </div>
                          </Button>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            
            {/* Sign Out Button - Below all navigation sections */}
            <div className="border-t pt-4 mt-4">
              <Button
                variant="ghost"
                onClick={() => {
                  closeMenu();
                  window.location.href = "/api/logout";
                }}
                className="w-full justify-start gap-3 h-11 px-3 rounded-lg transition-all duration-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
              >
                <X className="h-4 w-4" />
                <div className="text-left">
                  <div className="font-medium text-sm">Sign Out</div>
                  <div className="text-xs text-red-500">End your session</div>
                </div>
              </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}