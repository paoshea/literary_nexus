import { UltraDeploymentSafeHeader } from "@/components/ultra-deployment-safe-header";
import { DesktopSidebar } from "@/components/desktop-sidebar";
import { FoundingMemberCelebration } from "@/components/founding-member-celebration";
import { NotificationToast } from "@/components/notification-center";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      <UltraDeploymentSafeHeader />
      <DesktopSidebar />
      {/* Responsive layout with desktop sidebar support */}
      <div className="pt-16 lg:pl-80">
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