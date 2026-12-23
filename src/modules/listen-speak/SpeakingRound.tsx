import { useState } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { getCourse } from "../../core/course.ts";
import { askedFor } from "../../core/history.ts";
import type { Word } from "../../core/content/index.ts";
import { meaningText, sayText } from "../../core/words.ts";
import { listenOnce, pronunciationScore, scoreLabel, stopListening } from "../../core/listening.ts";
import { speak } from "../../core/speech.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { ExampleSentence } from "../../core/ui/ExampleSentence.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { Progress } from "./Progress.tsx";
import { t } from "../../core/i18n/index.ts";

type Props = {
  words: Word[];
  /** false = relaxed practice: no scores, nothing counted. */
  graded: boolean;
  onBack: () => void;
  onRestart: () => void;
};

/** A score counts as "said correctly" from this value on. */
const PASS = 70;

type Attempt = { heard: string; score: number } | { error: string };

/** Pronunciation trainer: say the word, the browser listens, you get a score. */
export function SpeakingRound({ words, graded, onBack, onRestart }: Props) {
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  // Best score per word (graded mode).
  const [best, setBest] = useState<number[]>([]);
  const word = words[index];
  const target = word ? sayText(word) : "";

  if (index >= words.length) {
    const passed = best.filter((s) => s >= PASS).length;
    const average = best.length ? Math.round(best.reduce((a, b) => a + b, 0) / best.length) : 0;
    return (
      <div className="space-y-4">
        <Card className="text-center">
          <p className="text-4xl" aria-hidden="true">
            🎙️
          </p>
          <h2 className="mt-2 text-xl font-bold">{graded ? t("{passed} / {words} said well", { passed, words: words.length }) : t("Nice practice!")}</h2>
          <p className="text-stone-600 dark:text-stone-400">
            {graded ? t("Average score: {average}", { average }) : t("You practised {words} words.", { words: words.length })}
          </p>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onBack}>{t("Back")}</Button>
          <Button onClick={onRestart}>{t("Play again")}</Button>
        </div>
      </div>
    );
  }

  async function listen() {
    setAttempt(null);
    setListening(true);
    try {
      const heard = await listenOnce();
      const score = pronunciationScore(heard, target);
      setAttempt({ heard: heard[0] ?? "", score });
      if (graded) {
        const isFirst = best[index] === undefined;
        setBest((list) => Object.assign([...list], { [index]: Math.max(list[index] ?? 0, score) }));
        // The first try counts for progress, like an answer in the other modes.
        if (isFirst) {
          const detail = askedFor(getCourse(), word, `${heard[0] || t("(nothing heard)")} (${score}%)`);
          recordAnswer({ moduleId: "listen-speak", correct: score >= PASS, wordKey: word.key, detail });
        }
      }
    } catch (error) {
      setAttempt({ error: (error as Error).message });
    } finally {
      setListening(false);
    }
  }

  function next() {
    stopListening();
    if (graded && best[index] === undefined) setBest((list) => Object.assign([...list], { [index]: 0 }));
    setAttempt(null);
    setIndex(index + 1);
  }

  const verdict = attempt && "score" in attempt ? scoreLabel(attempt.score) : null;

  return (
    <div className="space-y-4">
      <Progress index={index} total={words.length} label={graded ? t("🎙️ Speak") : t("🎙️ Speak · practice")} />

      <div className="rounded-3xl glass p-6 text-center">
        <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">{t("Say it in {language}")}</p>
        <p className="mt-2 flex items-center justify-center gap-3 text-3xl font-bold">
          {target} <SpeakButton text={target} />
        </p>
        <p className="mt-1 text-stone-500">{meaningText(word)}</p>
      </div>

      <Button className="w-full min-h-16 text-lg" onClick={listening ? stopListening : listen}>
        {listening ? t("⏹ Listening… tap when done") : attempt ? t("🎙️ Try again") : t("🎙️ Tap and speak")}
      </Button>

      {attempt && (
        <Card className="space-y-2 text-center" aria-live="polite">
          {"error" in attempt ? (
            <p className="text-rose-700 dark:text-rose-400">{attempt.error}</p>
          ) : (
            <>
              <p className="text-sm text-stone-500">{t("I heard")}</p>
              <p className="text-xl font-semibold">{attempt.heard || t("… nothing. Try speaking a little louder.")}</p>
              {graded && attempt.heard && verdict && (
                <>
                  <p className={`text-4xl font-bold tabular-nums ${verdict.good ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
                    {attempt.score}
                    <span className="text-lg text-stone-400"> / 100</span>
                  </p>
                  <p className="font-medium">{verdict.text}</p>
                </>
              )}
              {!verdict?.good && attempt.heard && (
                <button type="button" onClick={() => speak(target, { rate: 0.6 })} className="text-sm text-amber-700 underline dark:text-amber-400">{t("🐢 Hear it slowly")}</button>
              )}
              <ExampleSentence word={word} />
            </>
          )}
        </Card>
      )}

      <Button variant="secondary" className="w-full" onClick={next}>
        {index + 1 >= words.length ? t("See results") : attempt ? t("Next") : t("Skip")}
      </Button>
      <p className="on-backdrop text-center text-xs text-stone-500">{t("Scores come from your browser's speech recognition. It isn't perfect: if it keeps mishearing you, that's okay.")}</p>
    </div>
  );
}
