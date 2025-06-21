import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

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
  
  // Detect external browser and disable aggressive verification
  const isExternalBrowser = !window.location.hostname.includes('replit.app') && 
                           !window.location.hostname.includes('replit.dev') &&
                           !window.location.hostname.includes('replit.io');

  // Skip health check in external browsers to prevent loops
  const { data: healthCheck } = useQuery({
    queryKey: ['/api/health'],
    queryFn: async () => {
      const response = await apiRequest("GET", '/api/health');
      return response.ok ? { status: 'healthy' } : { status: 'unhealthy' };
    },
    retry: false,
    refetchOnMount: !isExternalBrowser,
    refetchOnWindowFocus: false,
    enabled: !isExternalBrowser // Completely disable in external browsers
  });

  useEffect(() => {
    // Skip all deployment verification in external browsers
    if (isExternalBrowser) {
      console.log('Skipping deployment verification in external browser to prevent infinite loops');
      return;
    }

    const deploymentKey = "deployment-verification-2025-06-17-v1";
    
    // Skip if verification already completed for this session
    if (sessionStorage.getItem(deploymentKey)) return;
    
    // Wait for authentication state to be determined
    if (isLoading) return;
    
    const currentPath = window.location.pathname;
    
    console.log('Deployment Verification:', {
      path: currentPath,
      authenticated: isAuthenticated,
      userRole: user?.platformRole,
      healthStatus: healthCheck?.status
    });
    
    // Handle routing verification after deployment
    const verifyAndFixRouting = () => {
      // Safari-specific cache detection
      const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
      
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
      
      // Fix 2: Safari-specific Home page caching issue with forced reload
      if (currentPath === '/' && isAuthenticated) {
        if (isSafari) {
          console.log('Safari detected - forcing complete page reload to bypass cache');
          // Force complete page reload to bypass Safari cache
          window.location.reload();
          return;
        } else {
          console.log('Redirecting authenticated user to home dashboard');
          window.location.replace('/home');
          return;
        }
      }
      
      // Fix 3: Safari cache-busting for all authenticated pages
      if (isAuthenticated && isSafari) {
        const safariCacheKey = `safari-cache-fix-${currentPath}`;
        const lastCacheBust = sessionStorage.getItem(safariCacheKey);
        const now = Date.now();
        
        // Force reload if more than 30 seconds since last cache bust
        if (!lastCacheBust || (now - parseInt(lastCacheBust)) > 30000) {
          console.log('Safari cache bust required for authenticated page:', currentPath);
          sessionStorage.setItem(safariCacheKey, now.toString());
          window.location.reload();
          return;
        }
      }
      
      // Fix 4: Ensure unauthenticated users see landing page for protected routes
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
  }, [isAuthenticated, isLoading, user, healthCheck]);
  
  return null; // This component doesn't render anything
}