import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BookOpen, Search, Bell, User } from "lucide-react";
import { DeploymentResistantMobileNav } from "@/components/deployment-resistant-mobile-nav";

export function SimpleHeader() {

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white text-lg" />
            </div>
            <span className="text-xl font-serif font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
          </div>
        </Link>

        {/* Header Actions */}
        <div className="flex items-center space-x-1">
          <Link href="/search">
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-1" 
              onClick={(e) => {
                console.log("Search button clicked");
                e.preventDefault();
                window.location.href = "/search";
              }}
            >
              <Search className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/notifications">
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-1"
              onClick={(e) => {
                console.log("Notifications button clicked");
                e.preventDefault();
                window.location.href = "/notifications";
              }}
            >
              <Bell className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/profile">
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-1"
              onClick={(e) => {
                console.log("Profile button clicked");
                e.preventDefault();
                window.location.href = "/profile";
              }}
            >
              <User className="h-4 w-4" />
            </Button>
          </Link>
          <DeploymentResistantMobileNav />
        </div>
      </div>
    </header>
  );
}