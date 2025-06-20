import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Initialize PWA features with mobile detection
import("./hooks/useMobileDetection").then(({ useMobileDetection }) => {
  // Only register service worker if on mobile or explicitly requested
  const shouldRegisterSW = window.innerWidth <= 1024 || 
                          'ontouchstart' in window || 
                          import.meta.env.PROD;
  
  if (shouldRegisterSW) {
    import("./utils/pwa-utils").then(({ pwaManager }) => {
      pwaManager.registerServiceWorker().then((registered) => {
        if (registered) {
          console.log('PWA features enabled for mobile experience');
        }
      }).catch(console.error);
    }).catch(() => {
      console.log('PWA features not available');
    });
  }
}).catch(() => {
  console.log('Mobile detection not available');
});

// Initialize offline content manager (non-blocking)
import("./services/offline-content-manager").then(({ offlineContentManager }) => {
  offlineContentManager.init().catch(console.error);
}).catch(() => {
  console.log('Offline content manager not available');
});

createRoot(document.getElementById("root")!).render(<App />);
