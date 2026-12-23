import { useEffect, useState, type MouseEvent } from "react";
import { isSpeechSupported, speak } from "../speech.ts";
import { t } from "../i18n/index.ts";

type SpeakButtonProps = {
  /** The text to say, in the language of the course. */
  text: string;
  /** "sm" for inline use next to text, "md" for a standalone button. */
  size?: "sm" | "md";
  className?: string;
};

/**
 * A 🔊 button that pronounces a text. Tap twice to hear it slower.
 * Renders nothing if the browser can't speak.
 */
export function SpeakButton({ text, size = "md", className = "" }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  // Stop showing "speaking" if the text changes (e.g. next question).
  useEffect(() => setSpeaking(false), [text]);

  if (!isSpeechSupported()) return null;

  function onClick(event: MouseEvent) {
    // Don't also trigger a parent's click (e.g. flipping a card).
    event.stopPropagation();
    const utterance = speak(text);
    if (!utterance) return;
    setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
  }

  const sizeClass = size === "sm" ? "size-8 text-base" : "size-11 text-xl";

  return (
    <button
      type="button"
      onClick={onClick}
      // A mouse click shouldn't move keyboard focus here, so Space/Enter keep working
      // for the page (e.g. flipping a card). Keyboard users can still Tab to it.
      onMouseDown={(event) => event.preventDefault()}
      aria-label={t("Pronounce \"{text}\"", { text })}
      title={t("Listen (tap again for slower)")}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-stone-300 glass-field transition focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-white/20 ${
        speaking ? "animate-pulse border-amber-500" : ""
      } ${sizeClass} ${className}`}
    >
      <span aria-hidden="true">🔊</span>
    </button>
  );
}
