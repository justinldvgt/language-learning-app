import { useEffect } from "react";
import { msg, t } from "../../core/i18n/index.ts";
import { isSpeechSupported, stopSpeaking } from "../../core/speech.ts";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { getStories } from "./courseSentences.ts";
import { Dictation } from "./Dictation.tsx";
import { Stories } from "./Stories.tsx";

type Mode = "sentences" | "stories";
const MODES: { id: Mode; label: string }[] = [
  { id: "sentences", label: msg("⌨️ Type a sentence") },
  { id: "stories", label: msg("🎧 Listen and answer") },
];

/** Listening: type spoken sentences or, in courses that have them, answer questions about spoken texts. */
export default function ListeningPage() {
  const [stored, setMode] = useStoredState<Mode>("listening:mode", "sentences");
  const hasStories = getStories().length > 0;
  const mode = hasStories ? stored : "sentences";

  // Be quiet when the page is left.
  useEffect(() => () => stopSpeaking(), []);

  return (
    <div>
      <PageHeader
        icon="👂"
        title={t("Listening")}
        description={
          mode === "stories"
            ? t("Listen to a short text **without reading it**, then answer three questions.")
            : t("Play the sentence, then **type exactly what you hear**. Capital letters and punctuation don't count.")
        }
      />
      {!isSpeechSupported() ? (
        <Card>{t("This browser can't speak {language} aloud. Try Chrome, Edge or Safari.")}</Card>
      ) : (
        <>
          {hasStories && (
            <div className="mb-4 grid grid-cols-2 gap-2">
              {MODES.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === mode}
                  onClick={() => {
                    stopSpeaking();
                    setMode(id);
                  }}
                  className={`min-h-12 rounded-2xl px-2 text-sm font-bold sm:text-base focus-visible:outline-2 focus-visible:outline-amber-500 ${
                    id === mode ? "gel text-stone-950" : "border border-stone-300 glass-field dark:border-white/20"
                  }`}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          )}
          {mode === "stories" ? <Stories /> : <Dictation />}
          <p className="on-backdrop mt-4 text-sm">{t("The voice comes from your device. If you hear nothing or the accent sounds wrong, add a voice for {language} in your device's speech settings.")}</p>
        </>
      )}
    </div>
  );
}
