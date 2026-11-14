import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  BookOpen,
  Search,
  Bell,
  User,
  Menu,
  Home,
  Library,
  Edit3,
  Users,
  MessageSquare,
  Trophy,
  Settings,
  BarChart2
} from "lucide-react";

const navLinks = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/books", label: "Library", icon: Library },
  { href: "/narration", label: "Narration", icon: BookOpen },
  { href: "/book-editor", label: "Write", icon: Edit3 },
  { href: "/community-forum", label: "Community", icon: Users },
  { href: "/messaging", label: "Messages", icon: MessageSquare },
  { href: "/achievements-dashboard", label: "Achievements", icon: Trophy },
  { href: "/reading-stats", label: "Stats", icon: BarChart2 },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function SimpleHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between px-4 py-3">
        <a href="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white w-4 h-4" />
            </div>
            <span className="text-xl font-serif font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
          </div>
        </a>

        <div className="flex items-center space-x-1">
          <a
            href="/search"
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
          >
            <Search className="h-4 w-4" />
          </a>
          <a
            href="/notifications"
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
          >
            <Bell className="h-4 w-4" />
          </a>
          <a
            href="/profile"
            className="hidden sm:inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-9 px-3 p-1"
          >
            <User className="h-4 w-4" />
          </a>

          {/* Mobile hamburger menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="sm:hidden h-9 w-9 p-0">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <BookOpen className="text-white w-3 h-3" />
                  </div>
                  BookBridge
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1">
                {navLinks.map(({ href, label, icon: Icon }) => (
                  <a
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-gray-500" />
                    {label}
                  </a>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
