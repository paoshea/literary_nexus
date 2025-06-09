import { ImprovedNavigation } from "@/components/improved-navigation";
import { FoundingMemberCelebration } from "@/components/founding-member-celebration";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      <ImprovedNavigation />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        {/* Main content area with proper spacing for sidebar and mobile header */}
        <div className="mobile-content-wrapper lg:pl-80 pt-14 lg:pt-0">
          <main className="mobile-content min-h-screen px-4 lg:p-6">
            {children}
          </main>
        </div>
        
        {/* Global founding member celebration */}
        <FoundingMemberCelebration />
      </div>
    </>
  );
}