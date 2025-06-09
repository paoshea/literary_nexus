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
          <main className="min-h-screen px-4 pt-14 lg:p-6 lg:pt-6 mobile-main-content">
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