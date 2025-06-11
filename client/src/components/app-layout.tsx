import { ImprovedNavigation } from "@/components/improved-navigation";
import { FoundingMemberCelebration } from "@/components/founding-member-celebration";
import { NotificationToast } from "@/components/notification-center";
import { useLocation } from "wouter";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  
  // Check if we're on the Home page which needs full-width layout
  const isHomePage = location === "/";
  
  return (
    <>
      <ImprovedNavigation />
      <div className={isHomePage ? "" : "min-h-screen"}>
        {/* Main content area with conditional spacing for sidebar */}
        <div className={isHomePage ? "" : "lg:pl-80"}>
          <main className={isHomePage ? "lg:pt-0" : ""}>
            {children}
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