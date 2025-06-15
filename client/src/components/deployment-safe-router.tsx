import { useEffect, useState } from "react";
import { Switch, Route } from "wouter";

interface DeploymentSafeRouterProps {
  children: React.ReactNode;
}

/**
 * Ensures routing context is properly hydrated before rendering routes
 * Prevents deployment-specific routing failures by waiting for client-side hydration
 */
export function DeploymentSafeRouter({ children }: DeploymentSafeRouterProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Ensure we're running on client-side after hydration
    setIsHydrated(true);
  }, []);

  // During SSR or before hydration, render a minimal loading state
  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return <>{children}</>;
}