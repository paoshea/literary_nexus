import { UnifiedNavigation } from "@/components/unified-navigation";
import { FoundingMemberCelebration } from "@/components/founding-member-celebration";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <UnifiedNavigation />
      <main className="flex-1 pb-16 md:pb-0">
        {children}
      </main>
      
      {/* Global founding member celebration */}
      <FoundingMemberCelebration />
    </div>
  );
}