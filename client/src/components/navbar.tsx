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
import { useHasQuotes } from "@/hooks/useHasQuotes";
import { BookOpen, Bell, Settings, LogOut, User, Crown, Plus } from "lucide-react";
import { Link, useLocation } from "wouter";

export function Navbar() {
  const { user } = useAuth();
  const [location] = useLocation();
  const hasQuotes = useHasQuotes();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  // Consistent navigation following the refined 6-section structure
  const navItems = [
    { href: "/", label: "Dashboard", active: location === "/" },
    { href: "/book-generation", label: "Create", active: location.includes("/create") || location.includes("/book-generation") || location.includes("/ai-assistant") },
    { href: "/books", label: "Library", active: location.includes("/books") || location.includes("/library") },
    { href: "/narration", label: "Narration", active: location === "/narration" },
    { href: "/book-clubs", label: "Book Clubs", active: location.includes("/book-clubs") },
    { href: "/marketplace", label: "Marketplace", active: location.includes("/marketplace") || location.includes("/self-publishing") },
    { href: "/community-forum", label: "Community", active: location.includes("/community") || location.includes("/messages") || location.includes("/collaboration") }
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer">
              <BookOpen className="text-primary text-2xl" />
              <span className="font-serif text-xl font-semibold text-neutral">
                BookBridge
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a
                  className={`text-sm font-medium transition-colors ${
                    item.active
                      ? "text-primary"
                      : "text-gray-600 hover:text-primary"
                  }`}
                >
                  {item.label}
                </a>
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <SearchTrigger />

            {/* Add Quote Button (only shown after first quote) */}
            {hasQuotes && (
              <Link href="/quick-quotes">
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden sm:flex items-center space-x-1 text-primary hover:bg-primary/10"
                  data-testid="nav-add-quote"
                >
                  <Plus className="w-4 h-4" />
                  <span>Quote</span>
                </Button>
              </Link>
            )}

            {/* Notifications */}
            <NotificationSystem />

            {/* User Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl || ""} alt={user?.firstName || ""} />
                    <AvatarFallback>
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
                {user?.isAuthor && (
                  <DropdownMenuItem asChild>
                    <Link href="/author-dashboard">
                      <Crown className="mr-2 h-4 w-4" />
                      <span>Author Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                )}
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
    </nav>
  );
}
