import { UltraDeploymentSafeHeader } from "@/components/ultra-deployment-safe-header";
import { DesktopSidebar } from "@/components/desktop-sidebar";
import { FoundingMemberCelebration } from "@/components/founding-member-celebration";
import { NotificationToast } from "@/components/notification-center";
import { SafariCacheBuster } from "@/components/safari-cache-buster";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      {/* Safari mobile cache invalidation */}
      <SafariCacheBuster />
      
      <UltraDeploymentSafeHeader />
      
      {/* Desktop-only sidebar - completely hidden on mobile */}
      <div className="hidden lg:block">
        <DesktopSidebar />
      </div>
      
      {/* Responsive layout - mobile header spacing (64px header + 48px quick bar) on mobile, sidebar padding on desktop */}
      <div className="pt-28 lg:pt-16 lg:pl-80">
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