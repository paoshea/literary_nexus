import { useState, useEffect } from "react";
import { UltraDeploymentSafeHeader } from "@/components/ultra-deployment-safe-header";
import { DesktopSidebar } from "@/components/desktop-sidebar";
import { FoundingMemberCelebration } from "@/components/founding-member-celebration";
import { NotificationToast } from "@/components/notification-center";
import { SafariCacheBuster } from "@/components/safari-cache-buster";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Listen for sidebar collapse state changes
  useEffect(() => {
    const checkSidebarState = () => {
      const collapsed = localStorage.getItem('sidebar-collapsed') === 'true';
      setIsSidebarCollapsed(collapsed);
    };

    // Initial check
    checkSidebarState();

    // Listen for custom sidebar toggle events for immediate response
    const handleSidebarToggle = (e: CustomEvent) => {
      setIsSidebarCollapsed(e.detail.collapsed);
    };

    // Listen for storage changes (when sidebar is toggled)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'sidebar-collapsed') {
        checkSidebarState();
      }
    };

    window.addEventListener('sidebar-toggle', handleSidebarToggle as EventListener);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('sidebar-toggle', handleSidebarToggle as EventListener);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <>
      {/* Safari mobile cache invalidation */}
      <SafariCacheBuster />
      
      <UltraDeploymentSafeHeader />
      
      {/* Desktop-only sidebar - completely hidden on mobile */}
      <div className="hidden lg:block">
        <DesktopSidebar />
      </div>
      
      {/* Responsive layout with dynamic sidebar padding */}
      <div className={`pt-28 lg:pt-16 transition-all duration-300 ${
        isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-80'
      }`}>
        <main>
          {children}
        </main>
        
        {/* Global founding member celebration */}
        <FoundingMemberCelebration />
        
        {/* Real-time notification toasts */}
        <NotificationToast />
      </div>
    </>
  );
}