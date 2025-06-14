import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect } from "react";

export function DashboardRedirect() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      // Redirect non-authenticated users to home
      setLocation("/");
      return;
    }

    // Role-based dashboard routing
    if (user?.isAuthor) {
      setLocation("/author-books");
    } else if (user?.platformRole === 'publisher') {
      setLocation("/self-publishing-marketplace");
    } else if (user?.platformRole === 'reader') {
      setLocation("/books");
    } else {
      // Fallback to home for users without specific roles
      setLocation("/");
    }
  }, [user, isAuthenticated, isLoading, setLocation]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to your dashboard...</p>
      </div>
    </div>
  );
}