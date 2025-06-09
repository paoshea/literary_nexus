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
        <div className="lg:pl-80">
          <div className="lg:hidden h-14"></div>
          <main className="min-h-screen p-4 lg:p-6">
            {children}
          </main>
        </div>
        
        {/* Global founding member celebration */}
        <FoundingMemberCelebration />
      </div>
    </>
  );
}