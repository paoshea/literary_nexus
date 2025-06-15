import { BulletproofNavigation } from "@/components/bulletproof-navigation";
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
      <BulletproofNavigation />
      {/* Remove min-h-screen to eliminate mobile spacing issues */}
      <div className="pt-14">
        {/* Main content area with conditional spacing for sidebar */}
        <div className={isHomePage ? "" : "lg:pl-80"}>
          <main>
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