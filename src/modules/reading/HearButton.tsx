import { useEffect, useState } from "react";
import { isSpeechSupported, speakLong, stopSpeaking } from "../../core/speech.ts";
import { t } from "../../core/i18n/index.ts";

/** Reads a paragraph aloud; a second click stops. Renders nothing if the browser can't speak. */
export function HearButton({ text }: { text: string }) {
  const [playing, setPlaying] = useState(false);

  // Be quiet when the page is left.
  useEffect(() => {
    if (!playing) return;
    return () => stopSpeaking();
  }, [playing]);

  if (!isSpeechSupported()) return null;

  function toggle() {
    if (playing) {
      setPlaying(false); // the effect above stops the voice
      return;
    }
    setPlaying(true);
    speakLong(text, () => setPlaying(false));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="glass-field mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-300 px-4 text-sm font-bold transition hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-(--accent) dark:border-white/20"
    >
      <span aria-hidden="true">{playing ? "⏹️" : "🔊"}</span>
      {playing ? t("Stop") : t("Hear this paragraph")}
    </button>
  );
}
