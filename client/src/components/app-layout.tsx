import { ImprovedNavigation } from "@/components/improved-navigation";
import { FoundingMemberCelebration } from "@/components/founding-member-celebration";
import { NotificationToast } from "@/components/notification-center";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      <ImprovedNavigation />
      <div className="min-h-screen">
        {/* Main content area with proper spacing for sidebar and mobile header */}
        <div className="lg:pl-80">
          <main className="mobile-main-content">
            <div className="mobile-content-start">
              {children}
            </div>
          </main>
        </div>
        
        {/* Global founding member celebration */}
        <FoundingMemberCelebration />
        
        {/* Real-time notification toasts */}
        <NotificationToast />
      </div>
    </>
  );
}