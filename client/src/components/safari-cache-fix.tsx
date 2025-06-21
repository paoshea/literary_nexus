import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

/**
 * Safari Cache Fix Component
 * Handles Safari's aggressive caching that prevents correct page display after deployment
 */
export function SafariCacheFix() {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const isExternalBrowser = !window.location.hostname.includes('replit.app') && 
                             !window.location.hostname.includes('replit.dev') &&
                             !window.location.hostname.includes('replit.io');
    
    // Skip Safari fixes in external browsers to prevent infinite loops
    if (!isSafari || isExternalBrowser) return;

    const safariFixKey = "safari-deployment-fix-2025-06-17-v2";
    const currentPath = window.location.pathname;
    
    console.log('Safari Cache Fix - Path:', currentPath, 'Auth:', isAuthenticated, 'User Role:', user?.platformRole);

    // Platform Owner specific cache handling disabled in external browsers
    if (isAuthenticated && user?.platformRole === 'platform_owner' && !isExternalBrowser) {
      const lastFixTimestamp = localStorage.getItem(safariFixKey);
      const now = Date.now();
      
      // Force complete refresh if more than 5 minutes since last fix (Replit only)
      if (!lastFixTimestamp || (now - parseInt(lastFixTimestamp)) > 300000) {
        console.log('Safari platform owner - forcing complete cache clear (Replit only)');
        
        // Clear all browser storage
        sessionStorage.clear();
        localStorage.removeItem('deployment-verification-2025-06-17-v1');
        
        // Set new fix timestamp
        localStorage.setItem(safariFixKey, now.toString());
        
        // Force hard reload with cache bypass
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.getRegistrations().then(registrations => {
            registrations.forEach(registration => registration.unregister());
          });
        }
        
        // Use setTimeout to ensure storage operations complete
        setTimeout(() => {
          window.location.href = window.location.href + (window.location.href.includes('?') ? '&' : '?') + '_safari_refresh=' + now;
        }, 100);
        
        return;
      }
    }

    // Clean up URL parameters added by Safari fix
    const url = new URL(window.location.href);
    if (url.searchParams.has('_safari_refresh')) {
      url.searchParams.delete('_safari_refresh');
      window.history.replaceState({}, '', url.toString());
    }
    
  }, [isAuthenticated, user]);

  return null;
}