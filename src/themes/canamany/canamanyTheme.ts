/**
 * Canamany's look for Astryx components: Roboto, yellow buttons, round corners, night-blue menus.
 * Values are [light, dark] and match src/index.css.
 *
 * After every change, and after updating Astryx, rebuild the files next to this one:
 *   npm run build-theme
 */
import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const ROBOTO = { family: "Roboto Variable", fallbacks: "Roboto, system-ui, sans-serif" };

export const canamanyTheme = defineTheme({
  name: "canamany",
  extends: neutralTheme,
  typography: { scale: { base: 16, ratio: 1.2 }, body: ROBOTO, heading: ROBOTO },
  tokens: {
    "--color-accent": ["#ffb800", "#ffb800"],
    "--color-on-accent": ["#090818", "#090818"],
    "--color-text-accent": ["#715000", "#ffcd73"],
    "--color-text-primary": ["#17172c", "#f4f5fb"],
    "--color-text-secondary": ["#54556b", "#c2c4db"],
    "--color-icon-primary": ["#17172c", "#f4f5fb"],
    "--color-icon-secondary": ["#54556b", "#c2c4db"],
    "--color-background-body": ["#f5f6ff", "#0a0a1c"],
    "--color-background-surface": ["#ffffff", "#2a2a4e"],
    "--color-background-card": ["#ffffff", "#25244a"],
    "--color-background-popover": ["#ffffff", "#25244a"],
    "--color-border": ["#17172c24", "#ffffff29"],
    "--color-border-control": ["#77788f", "#898bb0"],
    "--focus-outline-color": ["#815c01", "#ffb800"],
    "--radius-inner": "0.625rem",
    "--radius-element": "0.75rem",
    "--radius-container": "1.25rem",
    "--size-element-lg": "3rem",
  },
  components: {
    // Rows in lists are high enough to tap.
    "selector-option-row": { base: { minHeight: "2.75rem" } },
  },
});
