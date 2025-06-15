// DEPLOYMENT VERSION: 2025-06-15-v2 - Ultra-safe navigation for production
import { useState } from "react";
import { BookOpen, Search, Bell, User, Menu, X } from "lucide-react";

export function UltraDeploymentSafeHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Force new deployment cache - Version 2025-06-15-v2
  const navigateToPage = (url: string) => {
    window.location.href = url;
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  // Core navigation items with cache-busting version
  const coreNavItems = [
    { path: "/", label: "Home", desc: "Dashboard overview" },
    { path: "/books", label: "Reader Dashboard", desc: "Your reading workspace" },
    { path: "/author-books", label: "Create & Edit Books", desc: "Write and manage books" },
    { path: "/self-publishing-marketplace", label: "Marketplace", desc: "Publish and sell" },
    { path: "/analytics", label: "Analytics", desc: "Performance insights" },
    { path: "/community", label: "Community", desc: "Collaborative features" },
    { path: "/featuring-now", label: "Featuring Now", desc: "Current highlights" },
    { path: "/profile", label: "Profile", desc: "Account settings" }
  ];

  return (
    <>
      {/* Header - Force new deployment version */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700" data-deployment-version="2025-06-15-v2">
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
        <div className="fixed inset-0 z-40 lg:hidden" data-deployment-version="2025-06-15-v2">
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
            <div className="p-4 space-y-2">
              {coreNavItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    closeMobileMenu();
                    navigateToPage(item.path);
                  }}
                  className="w-full text-left p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                >
                  <div className="font-medium text-sm text-gray-900 dark:text-gray-100">{item.label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}