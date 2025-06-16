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

// Deployment-resistant navigation configuration
const MOBILE_NAVIGATION_SECTIONS = [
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
      { href: "/book-clubs", label: "Book Clubs", description: "Join discussions" },
      { href: "/mobile-reader", label: "Mobile Reader", description: "Read anywhere" },
      { href: "/reading-stats", label: "Reading Stats", description: "Track progress" }
    ]
  },
  {
    id: "writing",
    title: "Writing",
    icon: PenTool,
    items: [
      { href: "/author-books", label: "Create & Edit Books", description: "Write and manage books" },
      { href: "/quote-books", label: "Quote Books", description: "Curate quotes with collaboration features" },
      { href: "/photo-stories", label: "Photo Story Books", description: "Create multimedia content with collaboration" },
      { href: "/ai-assistant", label: "AI Assistant", description: "Writing help" },
      { href: "/writing-goals", label: "Writing Goals", description: "Set targets" },
      { href: "/collaboration-hub", label: "Collaboration Hub", description: "Work together" },
      { href: "/writing-challenges", label: "Writing Challenges", description: "Join challenges" },
      { href: "/author-gamification", label: "Author Achievements", description: "Track milestones" }
    ]
  },
  {
    id: "publishing",
    title: "Publishing",
    icon: Store,
    items: [
      { href: "/self-publishing-marketplace", label: "Self-Publishing Marketplace", description: "Publish books" },
      { href: "/organizations", label: "Publisher Organizations", description: "Manage orgs" },
      { href: "/revenue-analytics", label: "Revenue Analytics", description: "Track earnings" }
    ]
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: TrendingUp,
    items: [
      { href: "/real-time-analytics", label: "Real-Time Analytics", description: "Live dashboard updates with role-based metrics for Platform Owner, Publisher, Self-Publisher, Author, and Reader" },
      { href: "/reading-stats", label: "Reading Stats", description: "Personal metrics" },
      { href: "/author-analytics", label: "Author Analytics", description: "Writing performance" },
      { href: "/author-gamification", label: "Author Achievements", description: "Writing milestones" },
      { href: "/analytics", label: "Analytics Dashboard", description: "Comprehensive insights" }
    ]
  },
  {
    id: "community",
    title: "Community",
    icon: Users,
    items: [
      { href: "/collaboration-hub", label: "Collaboration Hub", description: "Work together" },
      { href: "/community", label: "Collaborative Collections", description: "Shared books" },
      { href: "/community-forum", label: "Forum", description: "Discussions" },
      { href: "/collaboration-analytics", label: "Collaboration Analytics", description: "Team metrics" }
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
      { href: "/profile", label: "Profile", description: "Account settings" },
      { href: "/platform-settings", label: "Platform Settings", description: "Admin controls" },
      { href: "/platform-owner-analytics", label: "Platform Analytics", description: "System insights" },
      { href: "/founding-members", label: "Founding Members", description: "Member management" },
      { href: "/preferences", label: "Preferences", description: "User preferences" }
    ]
  }
];

interface MobileNavigationProps {
  className?: string;
}

export function MobileNavigation({ className }: MobileNavigationProps) {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  // Initialize expanded sections on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mobile-nav-expanded');
      if (saved) {
        setExpandedSections(new Set(JSON.parse(saved)));
      } else {
        // Default all sections expanded for better UX
        setExpandedSections(new Set(MOBILE_NAVIGATION_SECTIONS.map(s => s.id)));
      }
    } catch (error) {
      // Fallback: expand all sections
      setExpandedSections(new Set(MOBILE_NAVIGATION_SECTIONS.map(s => s.id)));
    }
  }, []);

  // Save expanded state
  useEffect(() => {
    try {
      localStorage.setItem('mobile-nav-expanded', JSON.stringify(Array.from(expandedSections)));
    } catch (error) {
      console.warn('Failed to save mobile navigation state');
    }
  }, [expandedSections]);

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const handleNavigation = () => {
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className={`p-2 ${className}`}>
          <Menu className="h-5 w-5" />
          <span className="sr-only">Open navigation menu</span>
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
            {MOBILE_NAVIGATION_SECTIONS.map((section) => {
              const IconComponent = section.icon;
              const isExpanded = expandedSections.has(section.id);
              const isActive = location === section.href;

              // Handle sections with direct href (like Home)
              if (section.href) {
                return (
                  <Link key={section.id} href={section.href} onClick={handleNavigation}>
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

              // Handle sections with sub-items
              return (
                <div key={section.id} className="space-y-1">
                  <Button
                    variant="ghost"
                    onClick={() => toggleSection(section.id)}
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
                          <Link key={item.href} href={item.href} onClick={handleNavigation}>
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