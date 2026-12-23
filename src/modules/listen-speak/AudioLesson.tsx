import { useEffect, useMemo, useRef, useState } from "react";
import type { Word } from "../../core/content/index.ts";
import { exampleOf, learnText, meaningText } from "../../core/words.ts";
import { speak, stopSpeaking } from "../../core/speech.ts";
import { Button } from "../../core/ui/Button.tsx";
import { buildLesson, maxSpeechMs } from "./lesson.ts";
import { Progress } from "./Progress.tsx";
import { t } from "../../core/i18n/index.ts";

type Props = { words: Word[]; onBack: () => void };

/**
 * Plays the lesson step by step: speak → wait for the end → next step.
 * Pause keeps the position; play continues from the current word.
 */
export function AudioLesson({ words, onBack }: Props) {
  const steps = useMemo(() => buildLesson(words), [words]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [showText, setShowText] = useState(true);
  // Keep a reference: Chrome can forget an utterance (and never report its end) otherwise.
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const done = step >= steps.length;

  useEffect(() => {
    if (!playing || done) return;
    const current = steps[step];
    let cancelled = false;
    let timer: number | undefined; // one timer per step, so an old step can't clear a new one
    const advance = () => !cancelled && setStep((s) => s + 1);
    if (current.kind === "pause") {
      timer = window.setTimeout(advance, current.ms);
    } else {
      const utterance = speak(current.text, { language: current.language, rate: current.rate });
      utteranceRef.current = utterance;
      if (utterance) {
        const finish = () => {
          window.clearTimeout(timer);
          advance();
        };
        utterance.onend = finish;
        utterance.onerror = finish;
        // Safety net in case the browser never reports the end.
        timer = window.setTimeout(advance, maxSpeechMs(current.text, current.rate));
      } else advance();
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [step, playing, done, steps]);

  // Stop the voice when leaving the lesson.
  useEffect(() => () => stopSpeaking(), []);

  const wordIndex = done ? words.length - 1 : steps[step].wordIndex;
  const word = words[wordIndex];

  function pause() {
    setPlaying(false);
    stopSpeaking();
  }

  function jumpToWord(target: number) {
    stopSpeaking();
    const first = steps.findIndex((s) => s.wordIndex === target);
    setStep(first === -1 ? steps.length : first);
    setPlaying(true);
  }

  if (done) {
    return (
      <div className="glass space-y-4 rounded-3xl p-5 text-center">
        <p className="text-4xl" aria-hidden="true">
          🎉
        </p>
        <h2 className="text-xl font-bold">{t("Lesson done: {words} words", { words: words.length })}</h2>
        <p className="text-stone-600 dark:text-stone-400">{t("Great listening! Practise these words in the other modes to make them stick.")}</p>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onBack}>{t("Back")}</Button>
          <Button onClick={() => jumpToWord(0)}>{t("Play again")}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Progress index={wordIndex} total={words.length} label={t("🚶 Audio lesson")} />

      <div className="rounded-3xl glass p-8 text-center">
        {showText ? (
          <>
            <p className="text-3xl font-bold">{learnText(word)}</p>
            <p className="mt-2 text-stone-500">{meaningText(word)}</p>
            {exampleOf(word).text && <p className="mt-3 text-sm italic text-stone-500">{exampleOf(word).text}</p>}
          </>
        ) : (
          <p className="text-5xl" aria-label={t("Listening")}>
            🎧
          </p>
        )}
        <p className="mt-4 text-sm text-amber-700 dark:text-amber-400">
          {steps[step].kind === "pause" && steps[step].ms >= 2000 ? t("🗣️ Your turn: say it out loud") : " "}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Button variant="secondary" onClick={() => jumpToWord(Math.max(0, wordIndex - 1))} aria-label={t("Previous word")}>
          ⏮
        </Button>
        {playing ? (
          <Button onClick={pause}>{t("⏸ Pause")}</Button>
        ) : (
          <Button onClick={() => jumpToWord(wordIndex)}>{t("▶ Play")}</Button>
        )}
        <Button variant="secondary" onClick={() => jumpToWord(wordIndex + 1)} aria-label={t("Next word")}>
          ⏭
        </Button>
      </div>

      <label className="on-backdrop flex items-center justify-center gap-2 text-sm text-stone-600 dark:text-stone-400">
        <input type="checkbox" checked={showText} onChange={(e) => setShowText(e.target.checked)} className="accent-amber-500" />
        {t("Show the words (turn off for ears only)")}
      </label>

      <button
        type="button"
        onClick={() => {
          stopSpeaking();
          onBack();
        }}
        className="on-backdrop text-sm text-stone-500 underline-offset-2 hover:underline"
      >{t("End lesson")}</button>
    </div>
  );
}
