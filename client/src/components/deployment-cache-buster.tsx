import { useEffect, useRef } from "react";
import { queryClient } from "@/lib/queryClient";

const DEPLOYMENT_VERSION = "2025-06-17-v4-safe-cache-fix";

export function DeploymentCacheBuster() {
  const hasRun = useRef(false);

  useEffect(() => {
    // Prevent infinite loops - only run once per session
    if (hasRun.current) return;
    
    const lastVersion = localStorage.getItem('deployment-version');
    
    if (lastVersion !== DEPLOYMENT_VERSION) {
      hasRun.current = true;
      console.log('🔄 Safe deployment cache reset...');
      
      // Clear browser caches safely
      if ('caches' in window) {
        caches.keys().then(names => {
          names.forEach(name => caches.delete(name));
        }).catch(() => {
          // Ignore cache clearing errors
        });
      }
      
      // Clear localStorage selectively
      const preserve = [
        'founding-member-celebration-9023199',
        'founding-member-celebration-127488827',
        'founding-member-celebration-186838899'
      ];
      
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && !preserve.includes(key) && key !== 'deployment-version') {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      // Clear query cache without infinite reload
      queryClient.clear();
      
      // Update deployment version first
      localStorage.setItem('deployment-version', DEPLOYMENT_VERSION);
      
      // Only force navigation if we're on wrong page
      const currentPath = window.location.pathname;
      if (currentPath === '/platform-admin' || currentPath.includes('/admin')) {
        window.history.replaceState(null, '', '/');
        window.location.reload();
      }
    }
  }, []); // Empty dependency array - run only once

  return null;
}