import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./app/App";
import "./styles/index.css";
import { bootstrapAnalyticsConsent } from "./app/lib/analytics";

bootstrapAnalyticsConsent();

const root = document.getElementById("root")!;

// The production build is prerendered; the dev server starts with an empty root.
if (root.hasChildNodes()) {
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(<App />);
}
