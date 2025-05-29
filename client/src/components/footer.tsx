import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { 
  Home, 
  Search, 
  Bell, 
  User, 
  BookOpen,
  MessageCircle,
  Crown,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

export function Footer() {
  const [location] = useLocation();
  const { user } = useAuth();

  // Get unread notification count for badge
  const { data: unreadCount } = useQuery({
    queryKey: ["/api/notifications/unread-count"],
    refetchInterval: 30000,
  });

  const unreadCountData = unreadCount as { count: number } | undefined;
  const totalUnread = unreadCountData?.count || 0;

  const navItems = [
    {
      href: "/",
      label: "Home",
      icon: Home,
      active: location === "/" || location === "/dashboard"
    },
    {
      href: "/search",
      label: "Search",
      icon: Search,
      active: location === "/search"
    },
    {
      href: "/notifications",
      label: "Notifications",
      icon: Bell,
      active: location === "/notifications",
      badge: totalUnread
    },
    ...(user?.isAuthor ? [{
      href: "/author-dashboard",
      label: "Author",
      icon: Crown,
      active: location === "/author-dashboard"
    }] : []),
    {
      href: "/profile",
      label: "Profile",
      icon: User,
      active: location === "/profile"
    }
  ];

  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 sticky bottom-0 z-40 md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                size="sm"
                className={`flex flex-col items-center space-y-1 relative px-3 py-2 ${
                  item.active 
                    ? "text-blue-600 dark:text-blue-400" 
                    : "text-gray-600 dark:text-gray-400"
                }`}
              >
                <div className="relative">
                  <IconComponent className="h-5 w-5" />
                  {item.badge && item.badge > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center p-0 text-xs"
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </Badge>
                  )}
                </div>
                <span className="text-xs font-medium">{item.label}</span>
              </Button>
            </Link>
          );
        })}
      </div>
    </footer>
  );
}