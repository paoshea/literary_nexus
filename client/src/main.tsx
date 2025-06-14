import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { pwaManager } from "./utils/pwa-utils";

// Initialize PWA features
pwaManager.registerServiceWorker().then((registered) => {
  if (registered) {
    console.log('PWA features enabled');
  }
});

// Initialize offline content manager
import("./services/offline-content-manager").then(({ offlineContentManager }) => {
  offlineContentManager.init().catch(console.error);
});

createRoot(document.getElementById("root")!).render(<App />);
