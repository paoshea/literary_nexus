import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Simplified main.tsx for debugging
const root = document.getElementById("root");
if (root) {
  console.log('Root element found, rendering App...');
  createRoot(root).render(<App />);
  console.log('App rendered successfully');
} else {
  console.error('Root element not found!');
}
