import { ImprovedNavigation } from "@/components/improved-navigation";
import { FoundingMemberCelebration } from "@/components/founding-member-celebration";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <ImprovedNavigation />
      
      {/* Main content area with proper spacing for sidebar and mobile header */}
      <div className="lg:pl-80">
        <main className="mobile-content min-h-screen pt-[56px] lg:pt-0 p-4 lg:p-6">
          {children}
        </main>
      </div>
      
      {/* Global founding member celebration */}
      <FoundingMemberCelebration />
    </div>
  );
}