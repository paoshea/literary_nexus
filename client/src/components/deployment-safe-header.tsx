import { useState } from "react";
import { BookOpen, Search, Bell, User, Menu } from "lucide-react";

export function DeploymentSafeHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  // Navigation items - deployment resistant
  const navigationItems = [
    { href: "/", label: "Home", description: "Dashboard overview" },
    { href: "/books", label: "Reader Dashboard", description: "Your reading workspace" },
    { href: "/narration", label: "Narration", description: "Listen to your library and private manuscripts" },
    { href: "/author-books", label: "Create & Edit Books", description: "Write and manage books" },
    { href: "/bullet-journal", label: "Bullet Journal", description: "Daily journal, goals, and AI prompts" },
    { href: "/self-publishing-marketplace", label: "Marketplace", description: "Publish and sell" },
    { href: "/analytics", label: "Analytics", description: "Performance insights" },
    { href: "/community", label: "Community", description: "Collaborative features" },
    { href: "/featuring-now", label: "Featuring Now", description: "Current highlights" },
    { href: "/profile", label: "Profile", description: "Account settings" }
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo - Pure HTML */}
          <a href="/" className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white text-lg" />
            </div>
            <span className="text-xl font-serif font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
          </a>

          {/* Header Actions - Pure HTML */}
          <div className="flex items-center space-x-1">
            <a 
              href="/search"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
            >
              <Search className="h-4 w-4" />
            </a>
            <a 
              href="/notifications"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
            >
              <Bell className="h-4 w-4" />
            </a>
            <a 
              href="/profile"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
            >
              <User className="h-4 w-4" />
            </a>
            {/* Mobile Menu Toggle */}
            <button 
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu - Pure HTML & CSS */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={closeMobileMenu}></div>
          <div className="fixed right-0 top-0 h-full w-[300px] bg-white dark:bg-gray-900 shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">Navigation</h2>
              <button onClick={closeMobileMenu} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                ×
              </button>
            </div>
            <div className="p-4 space-y-2">
              {navigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className="block p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="font-medium text-sm">{item.label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{item.description}</div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}