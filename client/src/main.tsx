import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Initialize PWA features (non-blocking) - only in production
if (import.meta.env.PROD) {
  import("./utils/pwa-utils").then(({ pwaManager }) => {
    pwaManager.registerServiceWorker().then((registered) => {
      if (registered) {
        console.log('PWA features enabled');
      }
    }).catch(console.error);
  }).catch(() => {
    console.log('PWA features not available');
  });
}

// Initialize offline content manager (non-blocking)
import("./services/offline-content-manager").then(({ offlineContentManager }) => {
  offlineContentManager.init().catch(console.error);
}).catch(() => {
  console.log('Offline content manager not available');
});

createRoot(document.getElementById("root")!).render(<App />);
