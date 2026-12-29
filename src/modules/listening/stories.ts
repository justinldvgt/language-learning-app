/** Spoken texts with questions ("Listen and answer"). One voice reads them, so write messages or announcements, not dialogues. */
import type { Level } from "../../core/content/types.ts";
import type { LessonPair } from "../../core/course.ts";

export type StoryQuestion = {
  /** In the language the learner already speaks. */
  question: string;
  /** Three options. The first one is right; the app shuffles them. */
  options: [string, string, string];
  /** The part of a line that proves the answer. */
  quote: string;
};

export type Story = {
  /** Never change it: results are saved by id. */
  id: string;
  level: Level;
  icon: string;
  /** Written with both(). It says where you hear the text, not what happens. */
  title: string;
  /** The text line by line with its meaning, shown after the questions. */
  lines: LessonPair[];
  questions: StoryQuestion[];
};

/** Best results per text (core/bestResults.ts). */
export const STORIES_KEY = "listening:stories";

/** The whole text for the voice. */
export const storyText = (lines: string[]) => lines.join(" ");
