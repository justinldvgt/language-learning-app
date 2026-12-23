import type { ComponentType } from "react";

/**
 * The contract every learning module fulfils.
 * Each module folder's index.ts exports one object of this shape,
 * and the registry turns it into a home-screen card, a nav link and a route.
 */
export type LearningModule = {
  /** Unique, kebab-case id, e.g. "flashcards". Usually the folder name. */
  id: string;
  /** Short name shown on the home screen and in the navigation. */
  title: string;
  /** One sentence explaining what the learner does in this module. **Bold** and *italic* (German) words are highlighted. */
  description: string;
  /** Optional shorter name for the navigation tabs, e.g. "Typing" for "Type the answer". */
  navTitle?: string;
  /** Optional extra words (English or German) that find the module in the search, e.g. "dictation audio hören". */
  keywords?: string;
  /** An emoji used as the module's icon. */
  icon: string;
  /** The module's own vivid colour, as hex. Used for its icon, highlights and background. */
  color?: string;
  /** URL path, starting with "/", e.g. "/flashcards". Must be unique. */
  route: string;
  /** The module's main screen. It may define its own sub-routes. */
  component: ComponentType;
  /** Optional: today's suggested item. The daily plan names it and links to it. */
  getSuggestion?: () => { title: string; route: string } | undefined;
  /** Set to false to hide the module without deleting it. */
  enabled: boolean;
};
