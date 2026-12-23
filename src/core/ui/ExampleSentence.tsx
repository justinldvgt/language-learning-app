import type { Word } from "../content/index.ts";
import { getCourse } from "../course.ts";
import { markWord } from "../emphasis.ts";
import { exampleOf } from "../words.ts";
import { Rich } from "./Rich.tsx";
import { SpeakButton } from "./SpeakButton.tsx";

type ExampleSentenceProps = {
  word: Word;
  className?: string;
};

/** The word's example sentence in the language you learn (the word in bold), its translation and a 🔊 button. */
export function ExampleSentence({ word, className = "" }: ExampleSentenceProps) {
  const { text, translation, highlight } = exampleOf(word);
  // Own exercises may have no example sentence.
  if (!text.trim()) return null;
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <div className="text-sm">
        <p className="italic" lang={getCourse()}>
          <Rich text={markWord(text, highlight)} />
        </p>
        <p className="text-stone-500">{translation}</p>
      </div>
      <SpeakButton text={text} size="sm" />
    </div>
  );
}
