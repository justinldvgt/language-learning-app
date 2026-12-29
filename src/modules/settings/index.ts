import type { LearningModule } from "../types.ts";
import SettingsPage from "./SettingsPage.tsx";

/** Settings: daily goal, levels, light/dark theme, backup and reset. */
export const settingsModule: LearningModule = {
  id: "settings",
  title: "Settings",
  description: "Daily goal, levels, **dark mode**, and saving or restoring a backup of your progress.",
  keywords: "options theme name reminder backup export import level einstellungen",
  icon: "⚙️",
  color: "#5b6b8c",
  route: "/settings",
  component: SettingsPage,
  courses: ["de", "en", "sv"],
  enabled: true,
};
