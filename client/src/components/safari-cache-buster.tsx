// Safari Mobile Cache Invalidation Component - Force New Deployment Recognition
import { useEffect } from "react";

export function SafariCacheBuster() {
  useEffect(() => {
    // Comprehensive Safari mobile cache invalidation
    const timestamp = Date.now();
    const version = "2025-06-15-v3";
    
    // 1. DOM-level cache busting
    document.documentElement.setAttribute('data-deployment-cache-bust', timestamp.toString());
    document.documentElement.setAttribute('data-safari-deployment-version', version);
    
    // 2. Meta tag cache invalidation
    const metaTags = [
      { name: 'safari-cache-bust', content: timestamp.toString() },
      { name: 'deployment-version', content: version },
      { name: 'mobile-cache-invalidation', content: `${timestamp}-safari` },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'default' }
    ];
    
    metaTags.forEach(({ name, content }) => {
      const existing = document.querySelector(`meta[name="${name}"]`);
      if (existing) {
        existing.setAttribute('content', content);
      } else {
        const meta = document.createElement('meta');
        meta.name = name;
        meta.content = content;
        document.head.appendChild(meta);
      }
    });
    
    // 3. Force Safari to recalculate viewport (avoid cache-bust key warning)
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      const currentContent = viewport.getAttribute('content') || '';
      // Use deployment-version instead of cache-bust to avoid warnings
      const newContent = currentContent.includes('deployment-version=') 
        ? currentContent.replace(/deployment-version=\d+/, `deployment-version=${timestamp}`)
        : currentContent + `, deployment-version=${timestamp}`;
      viewport.setAttribute('content', newContent);
    }
    
    // 4. Storage-based cache invalidation
    try {
      localStorage.setItem('safari-deployment-version', version);
      localStorage.setItem('last-cache-bust', timestamp.toString());
      sessionStorage.setItem('navigation-cache-version', version);
    } catch (e) {
      // Ignore storage errors
    }
    
    // 5. Force layout recalculation for Safari
    const body = document.body;
    body.style.transform = 'translateZ(0)';
    body.style.webkitBackfaceVisibility = 'hidden';
    
    setTimeout(() => {
      body.style.transform = '';
      body.style.webkitBackfaceVisibility = '';
    }, 150);
    
    // 6. Console notification for debugging
    console.log(`[Safari Cache Buster] Deployment version: ${version}, Timestamp: ${timestamp}`);
    
  }, []);
  
  return null; // This component doesn't render anything
}