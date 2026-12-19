import type { LearningModule } from "../types.ts";
import SettingsPage from "./SettingsPage.tsx";

/** Settings: daily goal, levels, light/dark theme, backup and reset. */
export const settingsModule: LearningModule = {
  id: "settings",
  title: "Settings",
  description: "Daily goal, levels, dark mode, and saving or restoring a backup of your progress.",
  icon: "⚙️",
  route: "/settings",
  component: SettingsPage,
  enabled: true,
};
