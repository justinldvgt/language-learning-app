// Entry point: mounts the React app into <div id="root"> in index.html.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import { startSync } from "./core/cloud/sync.ts";
import { initAppLanguage } from "./core/i18n/index.ts";
import { initTheme } from "./core/settings.ts";
import "./index.css";

initTheme();
initAppLanguage(navigator.language);
startSync(); // keeps a logged-in user's progress in their account (does nothing without accounts)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
