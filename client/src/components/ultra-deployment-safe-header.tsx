// DEPLOYMENT VERSION: 2025-06-15-v3 - Safari cache-busting navigation
import { useState, useEffect } from "react";
import { BookOpen, Search, Bell, User, Menu, X } from "lucide-react";

export function UltraDeploymentSafeHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [forceRender, setForceRender] = useState(0);

  // Aggressive Safari mobile cache invalidation
  useEffect(() => {
    const timestamp = Date.now();
    setForceRender(timestamp);
    
    // Multiple cache-busting strategies for Safari mobile
    document.documentElement.setAttribute('data-cache-bust', timestamp.toString());
    document.documentElement.setAttribute('data-safari-force-update', '2025-06-15-v3');
    document.head.appendChild(Object.assign(document.createElement('meta'), {
      name: 'mobile-cache-bust',
      content: timestamp.toString()
    }));
    
    // Force layout recalculation
    document.body.style.transform = 'translateZ(0)';
    setTimeout(() => {
      document.body.style.transform = '';
    }, 100);
  }, []);

  // Safari-compatible navigation with cache busting
  const navigateToPage = (url: string) => {
    const cacheBuster = `?v=${Date.now()}`;
    window.location.href = url + cacheBuster;
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  // CURRENT PLATFORM NAVIGATION - 2025-06-15 Update
  const coreNavItems = [
    { path: "/", label: "Home", desc: "Dashboard overview" },
    // Reading Section (4 items)
    { path: "/books", label: "Library & Reading", desc: "Your books and reading" },
    { path: "/mobile-reader", label: "Mobile Reader", desc: "PWA reading experience" },
    { path: "/reader-gamification", label: "Reading Achievements", desc: "Goals and progress" },
    { path: "/book-clubs", label: "Book Clubs", desc: "Community reading" },
    // Writing Section (7 items) 
    { path: "/author-books", label: "Create & Edit Books", desc: "Write and manage books" },
    { path: "/quote-books", label: "Quote Collections", desc: "Personal quote books" },
    { path: "/book-editor/new", label: "New Book", desc: "Start writing" },
    { path: "/author-gamification", label: "Author Achievements", desc: "Writing progress" },
    { path: "/ai-writing-assistant", label: "AI Assistant", desc: "Writing help" },
    { path: "/collaboration-hub", label: "Collaboration Hub", desc: "Co-author projects" },
    { path: "/writing-analytics", label: "Writing Analytics", desc: "Author insights" },
    // Publishing Section (3 items)
    { path: "/self-publishing-marketplace", label: "Marketplace", desc: "Publish and sell" },
    { path: "/publisher-organizations", label: "Organizations", desc: "Publisher management" },
    { path: "/submissions", label: "Submissions", desc: "Manuscript submissions" },
    // Analytics Section (4 items)
    { path: "/analytics", label: "Reading Stats", desc: "Personal analytics" },
    { path: "/author-analytics", label: "Author Analytics", desc: "Writing insights" },
    { path: "/collaboration-analytics", label: "Collaboration Analytics", desc: "Team metrics" },
    { path: "/platform-owner-analytics", label: "Platform Analytics", desc: "Admin dashboard" },
    // Community Section (4 items)
    { path: "/collaboration-hub", label: "Collaboration Hub", desc: "Work together" },
    { path: "/community", label: "Collaborative Collections", desc: "Family Book access" },
    { path: "/community-forum", label: "Forum", desc: "Community discussions" },
    { path: "/live-sessions", label: "Live Sessions", desc: "Real-time events" },
    // Discover Section (2 items)
    { path: "/featuring-now", label: "Featuring Now", desc: "Current highlights" },
    { path: "/coming-soon", label: "Coming Soon", desc: "Future features" },
    // Account Section (5 items)
    { path: "/profile", label: "Profile", desc: "Account settings" },
    { path: "/platform-settings", label: "Platform Settings", desc: "Admin controls" },
    { path: "/platform-owner-analytics", label: "Platform Analytics", desc: "System overview" },
    { path: "/founding-members", label: "Founding Members", desc: "Member management" },
    { path: "/notifications", label: "Notifications", desc: "Activity updates" }
  ];

  return (
    <>
      {/* Header - Force new deployment version */}
      <header 
        className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700" 
        data-deployment-version="2025-06-15-v3"
        data-force-render={forceRender}
        key={`header-${forceRender}`}
      >
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo - Direct navigation */}
          <div 
            onClick={() => navigateToPage("/")}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white text-lg" />
            </div>
            <span className="text-xl font-serif font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
          </div>

          {/* Header Actions - Force onclick handlers */}
          <div className="flex items-center space-x-1">
            <button 
              onClick={() => navigateToPage("/search")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
              title="Search"
            >
              <Search className="h-4 w-4" />
            </button>
            <button 
              onClick={() => navigateToPage("/notifications")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
            </button>
            <button 
              onClick={() => navigateToPage("/profile")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
              title="Profile"
            >
              <User className="h-4 w-4" />
            </button>
            {/* Mobile Menu Toggle */}
            <button 
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
              title="Menu"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay - Force deployment version */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden" 
          data-deployment-version="2025-06-15-v3"
          key={`mobile-menu-${forceRender}`}
        >
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={closeMobileMenu}></div>
          <div className="fixed right-0 top-0 h-full w-[300px] bg-white dark:bg-gray-900 shadow-xl overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Navigation</h2>
              <button 
                onClick={closeMobileMenu} 
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                title="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 space-y-2" data-menu-timestamp={forceRender}>
              {coreNavItems.map((item, index) => (
                <button
                  key={`${item.path}-${forceRender}-${index}`}
                  onClick={() => {
                    closeMobileMenu();
                    navigateToPage(item.path);
                  }}
                  className="w-full text-left p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                  data-nav-item={item.path}
                  data-cache-version="2025-06-15-v3"
                >
                  <div className="font-medium text-sm text-gray-900 dark:text-gray-100">{item.label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.desc}</div>
                </button>
              ))}
              
              {/* Force Safari to recognize new navigation count */}
              <div className="text-xs text-gray-400 text-center py-2 border-t border-gray-200 dark:border-gray-700">
                {coreNavItems.length} features available • v{forceRender}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}