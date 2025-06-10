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
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        {/* Main content area with proper spacing for sidebar and mobile header */}
        <div className="lg:pl-80">
          <main className="min-h-[calc(100vh-3.5rem)] px-4 pt-14 lg:p-6 lg:pt-6 mobile-main-content scrollable-content">
            <div className="mobile-content-start page-container">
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