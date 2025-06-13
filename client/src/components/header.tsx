import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { SearchTrigger } from "@/components/search-trigger";
import { NotificationSystem } from "@/components/notification-system";
import { BookOpen, Bell, Settings, LogOut, User, Crown } from "lucide-react";
import { Link, useLocation } from "wouter";

export function Header() {
  const { user } = useAuth();
  const [location] = useLocation();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <BookOpen className="text-white text-lg" />
              </div>
              <span className="font-serif text-xl font-semibold text-gray-900 dark:text-gray-100">
                BookBridge
              </span>
            </div>
          </Link>

          {/* Desktop Navigation - Consistent with refined 5-section structure */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/">
              <a className={`text-sm font-medium transition-colors ${
                location === "/" 
                  ? "text-blue-600 dark:text-blue-400" 
                  : "text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
              }`}>
                Dashboard
              </a>
            </Link>
            <Link href="/book-generation">
              <a className={`text-sm font-medium transition-colors ${
                location.includes("/create") || location.includes("/book-generation") || location.includes("/ai-assistant")
                  ? "text-blue-600 dark:text-blue-400" 
                  : "text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
              }`}>
                Create
              </a>
            </Link>
            <Link href="/books">
              <a className={`text-sm font-medium transition-colors ${
                location.includes("/books") || location.includes("/library")
                  ? "text-gray-600 dark:text-gray-400" 
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              }`}>
                Library
              </a>
            </Link>
            <Link href="/self-publishing-marketplace">
              <a className={`text-sm font-medium transition-colors ${
                location.includes("/marketplace") || location.includes("/self-publishing")
                  ? "text-green-600 dark:text-green-400" 
                  : "text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400"
              }`}>
                Marketplace
              </a>
            </Link>
            <Link href="/community-forum">
              <a className={`text-sm font-medium transition-colors ${
                location.includes("/community") || location.includes("/messages") || location.includes("/collaboration")
                  ? "text-orange-600 dark:text-orange-400" 
                  : "text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400"
              }`}>
                Community
              </a>
            </Link>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-3">
            {/* Search - Hidden on mobile */}
            <div className="hidden sm:block">
              <SearchTrigger />
            </div>

            {/* Notifications */}
            <NotificationSystem />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl || ""} alt={user?.firstName || ""} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                      {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                    {user?.isAuthor && (
                      <div className="flex items-center space-x-1 mt-1">
                        <Crown className="w-3 h-3 text-amber-500" />
                        <span className="text-xs text-amber-600 font-medium">Author</span>
                      </div>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/notifications">
                    <Bell className="mr-2 h-4 w-4" />
                    <span>Notifications</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}