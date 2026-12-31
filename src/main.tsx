// Entry point: mounts the React app into <div id="root"> in index.html.
import "./index.css"; // first: it sets the order of the style layers
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Theme } from "@astryxdesign/core/theme";
import App from "./app/App.tsx";
import { defaultThemeSlug, themes } from "./astryx-themes.ts";
import { startSync } from "./core/cloud/sync.ts";
import { initAppLanguage } from "./core/i18n/index.ts";
import { watchFrameRate } from "./core/frameRate.ts";
import { initTheme } from "./core/settings.ts";

initTheme();
watchFrameRate();
initAppLanguage(navigator.language);
startSync(); // keeps a logged-in user's progress in their account (does nothing without accounts)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Astryx follows the light/dark setting that initTheme() puts on <html>. */}
    <Theme theme={themes[defaultThemeSlug]}>
      <App />
    </Theme>
  </StrictMode>,
);
