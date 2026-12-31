import { useState } from "react";
import { getTopics, type Word } from "../../core/content/index.ts";
import { fitWords, mixInRefreshers } from "../../core/difficulty.ts";
import { getLevelFit } from "../../core/levelFit.ts";
import { isListeningSupported } from "../../core/listening.ts";
import { shuffle } from "../../core/random.ts";
import { isSpeechSupported } from "../../core/speech.ts";
import { StartButton } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { LevelPicker } from "../../core/ui/LevelPicker.tsx";
import { useWordChoice } from "../../core/useModuleLevel.ts";
import { TopicPicker } from "../../core/ui/TopicPicker.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { AudioLesson } from "./AudioLesson.tsx";
import { DictationRound } from "./DictationRound.tsx";
import { wordsForMinutes } from "./lesson.ts";
import { SpeakingRound } from "./SpeakingRound.tsx";
import { msg, t } from "../../core/i18n/index.ts";

type Mode = "dictation" | "speaking" | "lesson";

const MODES: { id: Mode; icon: string; title: string; text: string }[] = [
  { id: "dictation", icon: "🎧", title: msg("Listen & type"), text: msg("Hear a word and write what you hear.") },
  { id: "speaking", icon: "🎙️", title: msg("Speak"), text: msg("Say the word. Get an instant pronunciation score, or practise without scores.") },
  { id: "lesson", icon: "🚶", title: msg("5-minute audio lesson"), text: msg("Hands-free: listen, repeat out loud, hear the meaning. Good for walks and commutes.") },
];

const ROUND_SIZE = 10;

/** Listen & speak: pick a mode and topic, then play. */
export default function ListenSpeakPage() {
  const topics = getTopics();
  const { level, levels, topicId, setTopicId, words, refreshWords } = useWordChoice("listen-speak", topics);
  const [mode, setMode] = useStoredState<Mode>("listen-speak:mode", "dictation");
  const [graded, setGraded] = useStoredState<boolean>("listen-speak:graded", true);
  const [playing, setPlaying] = useState<{ words: Word[]; id: number } | null>(null);

  const canSpeak = isSpeechSupported();
  const canListen = isListeningSupported();
  const blocked = !canSpeak || (mode === "speaking" && !canListen);

  function start() {
    const count = mode === "lesson" ? wordsForMinutes(5) : ROUND_SIZE;
    setPlaying({ words: mixInRefreshers(fitWords(shuffle(words), count, getLevelFit(levels)), shuffle(refreshWords)), id: Date.now() });
  }

  const back = () => setPlaying(null);
  const restart = () => start();
  const header = <PageHeader icon="🎧" title={t("Listen & speak")} />;

  if (playing) {
    return (
      <div key={playing.id}>
        {header}
        {mode === "dictation" && <DictationRound words={playing.words} onBack={back} onRestart={restart} />}
        {mode === "speaking" && <SpeakingRound words={playing.words} graded={graded} onBack={back} onRestart={restart} />}
        {mode === "lesson" && <AudioLesson words={playing.words} onBack={back} />}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        icon="🎧"
        title={t("Listen & speak")}
        description={t("Train your **ears** and your **pronunciation**, with your browser's voice and microphone.")}
      />

      <LevelPicker choice={level.choice} onChange={level.choose} refreshes={refreshWords.length > 0} />

      <div className="grid gap-2" role="radiogroup" aria-label={t("Mode")}>
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`flex gap-3 rounded-3xl border p-5 text-left transition-colors ${
              mode === m.id
                ? "border-amber-500 bg-amber-50 dark:bg-amber-950"
                : "border-stone-300 glass-field hover:border-amber-400 dark:border-white/20"
            }`}
          >
            <span className="flex-1">
              <span className="block font-semibold">{t(m.title)}</span>
              <span className="block text-sm text-stone-600 dark:text-stone-400">{t(m.text)}</span>
            </span>
            <span className="text-2xl" aria-hidden="true">
              {m.icon}
            </span>
          </button>
        ))}
      </div>

      {mode === "speaking" && (
        <Card>
          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block font-semibold">{t("Show scores")}</span>
              <span className="block text-sm text-stone-600 dark:text-stone-400">{t("Turn off for relaxed practice: no scores, nothing counted.")}</span>
            </span>
            <input type="checkbox" checked={graded} onChange={(e) => setGraded(e.target.checked)} className="size-6 accent-amber-500" />
          </label>
        </Card>
      )}

      <TopicPicker topics={topics} levels={levels} value={topicId} onChange={setTopicId} />

      {!canSpeak && (
        <Card className="text-sm">{t("This browser can't speak {language} aloud. Try Chrome, Edge or Safari.")}</Card>
      )}
      {canSpeak && mode === "speaking" && !canListen && (
        <Card className="text-sm">{t("This browser can't listen to your voice. Speaking works in Chrome, Edge and Safari (not Firefox).")}</Card>
      )}
      {mode === "lesson" && (
        <p className="on-backdrop w-fit text-sm text-stone-500">{t("About {n} words. Keep the screen on: some phones stop the voice when the screen locks.", { n: wordsForMinutes(5) })}</p>
      )}
      {mode === "speaking" && canListen && (
        <p className="on-backdrop w-fit text-sm text-stone-500">{t("Your browser will ask to use the microphone. Allow it to start.")}</p>
      )}

      <StartButton onClick={start} disabled={blocked || words.length === 0}>
        {mode === "lesson" ? t("▶ Play lesson") : t("Start · {n} words", { n: Math.min(ROUND_SIZE, words.length) })}
      </StartButton>
    </div>
  );
}
