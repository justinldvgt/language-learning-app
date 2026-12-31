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
    "--color-on-accent": ["#0c0a09", "#0c0a09"],
    "--color-text-accent": ["#7a4b00", "#ffcf5c"],
    "--color-text-primary": ["#1c1917", "#f5f5f4"],
    "--color-text-secondary": ["#55556b", "#c4c3da"],
    "--color-icon-primary": ["#1c1917", "#f5f5f4"],
    "--color-icon-secondary": ["#55556b", "#c4c3da"],
    "--color-background-body": ["#f4f6ff", "#0a0a1c"],
    "--color-background-surface": ["#ffffff", "#2a2a4e"],
    "--color-background-card": ["#ffffff", "#24244a"],
    "--color-background-popover": ["#ffffff", "#24244a"],
    "--color-border": ["#1c191724", "#ffffff29"],
    "--color-border-control": ["#78788f", "#8b8ab0"],
    "--focus-outline-color": ["#b45309", "#ffb800"],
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
