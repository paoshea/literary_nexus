import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

/**
 * Deployment-Safe Celebrations Manager
 * Prevents celebration infinite loops outside Replit environment
 */
export function useDeploymentSafeCelebrations() {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    // Detect external browser deployment
    const isExternalBrowser = !window.location.hostname.includes('replit.app') && 
                             !window.location.hostname.includes('replit.dev') &&
                             !window.location.hostname.includes('replit.io');
    
    // Disable all celebrations in external browsers to prevent infinite loops
    if (isExternalBrowser) {
      console.log('External browser detected - disabling celebrations to prevent infinite loops');
      
      // Set safety flags for all celebration types
      const safetyKeys = [
        `deployment-safety-${user.id}`,
        `founding-deployment-safety-${user.id}`,
        `tier-celebration-${user.id}-${user.subscriptionTier || 'free'}`,
        `founding-member-celebration-${user.id}`
      ];
      
      safetyKeys.forEach(key => {
        localStorage.setItem(key, 'true');
      });
    }
  }, [isAuthenticated, user]);

  return null;
}

/**
 * Reset celebration safety flags (for debugging)
 */
export function resetCelebrationSafety() {
  const keys = Object.keys(localStorage).filter(key => 
    key.includes('deployment-safety') || 
    key.includes('celebration')
  );
  
  keys.forEach(key => localStorage.removeItem(key));
  console.log('Reset celebration safety flags:', keys);
}