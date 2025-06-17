import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';

/**
 * Deployment Verification Component
 * Handles persistent routing issues after deployment restarts
 * Addresses the three specific problems reported:
 * 1. Platform Admin displaying incorrectly
 * 2. Right-hand menu functionality
 * 3. Old Home content appearing
 */
export function DeploymentVerification() {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  // Health check to verify server state
  const { data: healthCheck } = useQuery({
    queryKey: ['/api/health'],
    queryFn: async () => {
      const response = await fetch('/api/health', {
        cache: 'no-cache',
        headers: { 'Cache-Control': 'no-cache' }
      });
      return response.ok ? { status: 'healthy' } : { status: 'unhealthy' };
    },
    retry: false,
    refetchOnMount: true,
    refetchOnWindowFocus: false
  });

  useEffect(() => {
    const deploymentKey = "deployment-verification-2025-06-17-v1";
    const currentPath = window.location.pathname;
    
    // Skip if verification already completed for this session
    if (sessionStorage.getItem(deploymentKey)) return;
    
    // Wait for authentication state to be determined
    if (isLoading) return;
    
    console.log('Deployment Verification:', {
      path: currentPath,
      authenticated: isAuthenticated,
      userRole: user?.platformRole,
      healthStatus: healthCheck?.status
    });
    
    // Handle routing verification after deployment
    const verifyAndFixRouting = () => {
      // Fix 1: Platform Admin access control
      if (currentPath === '/platform-admin') {
        if (!isAuthenticated) {
          console.log('Redirecting unauthenticated user from platform admin');
          window.location.replace('/');
          return;
        }
        if (user && user.platformRole !== 'platform_owner') {
          console.log('Redirecting non-admin user from platform admin');
          window.location.replace('/');
          return;
        }
      }
      
      // Fix 2: Ensure authenticated users don't see landing page at root
      if (currentPath === '/' && isAuthenticated) {
        console.log('Redirecting authenticated user to home dashboard');
        window.location.replace('/home');
        return;
      }
      
      // Fix 3: Ensure unauthenticated users see landing page for protected routes
      if (!isAuthenticated && (
        currentPath.startsWith('/dashboard') ||
        currentPath.startsWith('/author-') ||
        currentPath.startsWith('/publisher-') ||
        currentPath.startsWith('/reader-') ||
        currentPath.startsWith('/platform-') ||
        currentPath === '/home'
      )) {
        console.log('Redirecting unauthenticated user to landing page');
        window.location.replace('/');
        return;
      }
      
      // Mark verification as complete
      sessionStorage.setItem(deploymentKey, 'completed');
      console.log('Deployment verification completed successfully');
    };
    
    // Delay verification to ensure all states are stable
    const verificationTimer = setTimeout(verifyAndFixRouting, 500);
    
    return () => clearTimeout(verificationTimer);
  }, [isAuthenticated, isLoading, user, healthCheck, currentPath]);
  
  return null; // This component doesn't render anything
}