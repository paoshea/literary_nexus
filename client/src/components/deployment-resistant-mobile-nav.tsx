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

// Hardcoded navigation that survives deployments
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
      { href: "/books", label: "Reader Dashboard" },
      { href: "/book-clubs", label: "Book Clubs" },
      { href: "/mobile-reader", label: "Mobile Reader" },
      { href: "/reading-stats", label: "Reading Stats" }
    ]
  },
  {
    id: "writing",
    title: "Writing",
    icon: PenTool,
    items: [
      { href: "/author-books", label: "Create & Edit Books" },
      { href: "/quote-books", label: "Quote Books" },
      { href: "/ai-assistant", label: "AI Assistant" },
      { href: "/writing-goals", label: "Writing Goals" },
      { href: "/collaboration-hub", label: "Collaboration Hub" },
      { href: "/writing-challenges", label: "Writing Challenges" },
      { href: "/author-gamification", label: "Author Achievements" }
    ]
  },
  {
    id: "publishing",
    title: "Publishing",
    icon: Store,
    items: [
      { href: "/self-publishing-marketplace", label: "Self-Publishing Marketplace" },
      { href: "/organizations", label: "Publisher Organizations" },
      { href: "/revenue-analytics", label: "Revenue Analytics" }
    ]
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: TrendingUp,
    items: [
      { href: "/reading-stats", label: "Reading Stats" },
      { href: "/author-analytics", label: "Author Analytics" },
      { href: "/author-gamification", label: "Author Achievements" },
      { href: "/analytics", label: "Analytics Dashboard" }
    ]
  },
  {
    id: "community",
    title: "Community",
    icon: Users,
    items: [
      { href: "/collaboration-hub", label: "Collaboration Hub" },
      { href: "/community", label: "Collaborative Collections" },
      { href: "/community-forum", label: "Forum" },
      { href: "/collaboration-analytics", label: "Collaboration Analytics" }
    ]
  },
  {
    id: "discover",
    title: "Discover",
    icon: Compass,
    items: [
      { href: "/featuring-now", label: "Featuring Now" },
      { href: "/coming-soon", label: "Coming Soon" }
    ]
  },
  {
    id: "account",
    title: "Account",
    icon: User,
    items: [
      { href: "/profile", label: "Profile" },
      { href: "/platform-settings", label: "Platform Settings" },
      { href: "/platform-owner-analytics", label: "Platform Analytics" },
      { href: "/founding-members", label: "Founding Members" },
      { href: "/preferences", label: "Preferences" }
    ]
  }
];

export function DeploymentResistantMobileNav() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // Initialize with all sections expanded
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mobile-nav-state');
      if (saved) {
        setExpanded(new Set(JSON.parse(saved)));
      } else {
        // Default: expand all sections
        setExpanded(new Set(NAVIGATION_CONFIG.map(s => s.id)));
      }
    } catch {
      // Fallback: expand all
      setExpanded(new Set(NAVIGATION_CONFIG.map(s => s.id)));
    }
  }, []);

  // Save state on changes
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
      <SheetContent side="left" className="w-80 p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="flex items-center gap-2 text-left">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            BookBridge
          </SheetTitle>
        </SheetHeader>
        
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-2">
            {NAVIGATION_CONFIG.map((section) => {
              const IconComponent = section.icon;
              const isExpanded = expanded.has(section.id);
              const isActive = location === section.href;

              // Direct link sections (like Home)
              if (section.href) {
                return (
                  <Link key={section.id} href={section.href} onClick={closeMenu}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className="w-full justify-start gap-3 h-10"
                    >
                      <IconComponent className="h-4 w-4" />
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
                    className="w-full justify-between h-10 px-3"
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent className="h-4 w-4" />
                      <span className="font-medium">{section.title}</span>
                    </div>
                    <ChevronRight
                      className={`h-4 w-4 transition-transform ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                    />
                  </Button>
                  
                  {isExpanded && section.items && (
                    <div className="ml-7 space-y-1">
                      {section.items.map((item) => {
                        const isItemActive = location === item.href;
                        return (
                          <Link key={item.href} href={item.href} onClick={closeMenu}>
                            <Button
                              variant={isItemActive ? "secondary" : "ghost"}
                              size="sm"
                              className="w-full justify-start px-3 h-8 text-sm"
                            >
                              {item.label}
                            </Button>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}