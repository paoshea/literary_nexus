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
    <header className="glass-nav sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo with Enhanced Literary Aesthetic */}
          <Link href="/" className="flex items-center space-x-3 cursor-pointer group">
            <div className="w-10 h-10 glass-card bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
              <BookOpen className="text-white text-lg" />
            </div>
            <span className="font-display text-2xl font-semibold text-primary-amber/90 group-hover:text-primary-amber transition-colors duration-300">
              BookBridge
            </span>
          </Link>

          {/* Enhanced Desktop Navigation with Literary Aesthetic */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className={`font-body text-sm font-medium transition-all duration-300 touch-target ${
              location === "/" 
                ? "text-primary-amber font-semibold" 
                : "text-text-secondary hover:text-primary-amber"
            }`}>
              Dashboard
            </Link>
            <Link href="/book-generation" className={`font-body text-sm font-medium transition-all duration-300 touch-target ${
              location.includes("/create") || location.includes("/book-generation") || location.includes("/ai-assistant")
                ? "text-primary-amber font-semibold" 
                : "text-text-secondary hover:text-primary-amber"
            }`}>
              Create
            </Link>
            <Link href="/books" className={`font-body text-sm font-medium transition-all duration-300 touch-target ${
              location.includes("/books") || location.includes("/library")
                ? "text-primary-amber font-semibold" 
                : "text-text-secondary hover:text-primary-amber"
            }`}>
              Library
            </Link>
            <Link href="/self-publishing-marketplace" className={`font-body text-sm font-medium transition-all duration-300 touch-target ${
              location.includes("/marketplace") || location.includes("/self-publishing")
                ? "text-primary-amber font-semibold" 
                : "text-text-secondary hover:text-primary-amber"
            }`}>
              Marketplace
            </Link>
            <Link href="/community-forum" className={`font-body text-sm font-medium transition-all duration-300 touch-target ${
              location.includes("/community") || location.includes("/messages") || location.includes("/collaboration")
                ? "text-primary-amber font-semibold" 
                : "text-text-secondary hover:text-primary-amber"
            }`}>
              Community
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
                  <Link href="/profile" className="flex items-center">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/notifications" className="flex items-center">
                    <Bell className="mr-2 h-4 w-4" />
                    <span>Notifications</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/narration" className="flex items-center">
                    <BookOpen className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Narration</span>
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