import type { Word } from "../content/index.ts";
import { exampleOf, learnText, meaningText, pluralText } from "../words.ts";
import { markWord } from "../emphasis.ts";
import { Rich } from "../ui/Rich.tsx";
import { SpeakButton } from "../ui/SpeakButton.tsx";
import { t } from "../i18n/index.ts";

type FlashcardProps = {
  word: Word;
  flipped: boolean;
  onFlip: () => void;
};

/** Shared styles for both sides of the card. */
const face =
  "absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl glass-solid p-6 text-center backface-hidden";

/**
 * A card that flips over when tapped: the learned word on the front, its meaning + details on the back.
 * The parent gives each card a new React `key`, so a new card always starts face up
 * (otherwise the next card's answer could flash during the flip back).
 * The 🔊 buttons are placed on top of the card but outside the flip button,
 * because a button inside another button is not allowed in HTML.
 */
export function Flashcard({ word, flipped, onFlip }: FlashcardProps) {
  const learned = learnText(word);
  const example = exampleOf(word);
  const plural = pluralText(word);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onFlip}
        // Screen readers read the visible side; the hidden side is aria-hidden.
        className="block h-80 w-full perspective-distant focus-visible:outline-none"
      >
        <div
          className={`relative h-full w-full transition-transform duration-500 transform-3d motion-reduce:transition-none ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          {/* Front: the learned word */}
          <div className={face} aria-hidden={flipped}>
            <span className="text-xs font-medium tracking-wide text-stone-500 uppercase">
              {t(word.type)} · {word.level}
            </span>
            <span className={`${learned.length > 24 ? "text-3xl" : learned.length > 14 ? "text-4xl" : "text-5xl"} font-black tracking-tight break-words`}>{learned}</span>
            <span className="mt-4 text-sm text-stone-500">{t("Tap to see the answer")}</span>
          </div>

          {/* Back: the meaning and details */}
          <div className={`${face} rotate-y-180`} aria-hidden={!flipped}>
            <span className="text-lg font-semibold text-stone-500">{learned}</span>
            <span className="text-3xl font-bold">{meaningText(word)}</span>
            {plural && (
              <span className="text-stone-600 dark:text-stone-400">{plural}</span>
            )}
            {/* The learner's own words may have no example. */}
            {example.text && (
              <span className="mt-2 border-t border-stone-200 pt-3 dark:border-stone-800">
                <span className="block italic"><Rich text={markWord(example.text, example.highlight)} /></span>
                <span className="block text-sm text-stone-600 dark:text-stone-400">
                  {example.translation}
                </span>
              </span>
            )}
          </div>
        </div>
      </button>

      {/* Pronounce the word (both sides) and, on the back, the example sentence. */}
      <SpeakButton text={learned} className="absolute top-3 right-3" />
      {flipped && example.text && (
        <SpeakButton text={example.text} size="sm" className="absolute right-3 bottom-3" />
      )}
    </div>
  );
}
