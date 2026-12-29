import { useEffect, useRef, useState, type FormEvent } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { courseInfo, getCourse, otherLanguage, pairIn } from "../../core/course.ts";
import { LevelPicker } from "../../core/ui/LevelPicker.tsx";
import { useModuleLevel } from "../../core/useModuleLevel.ts";
import { atLevels } from "../../core/levels.ts";
import { getLevelFilter, hasModuleLevels } from "../../core/settings.ts";
import type { Level } from "../../core/content/types.ts";
import { NORMAL_RATE, speak, stopSpeaking } from "../../core/speech.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { checkSentence, isUnderstood, pickSentence, type ListeningCheck, type ListeningStats } from "./check.ts";
import { getSentences } from "./courseSentences.ts";
import type { Sentence } from "./sentences.ts";
import { t } from "../../core/i18n/index.ts";

/** Much slower than normal, for typing along. */
const SLOWLY = 0.55;

/** Play a sentence, type it, see which words were right, go on to the next one. */
export function Dictation() {
  const course = getCourse();
  const { letters } = courseInfo();
  const level = useModuleLevel("listening");
  const sentences = hasModuleLevels() ? atLevels(getSentences(course), level.levels) : getSentences(course);
  const [stats, setStats] = useStoredState<ListeningStats>("listening:stats", {});
  const [sentence, setSentence] = useState<Sentence>(() => pickSentence(sentences, stats, level.levels));
  const { learned, meaning } = pairIn(sentence, course);
  const [typed, setTyped] = useState("");
  const [check, setCheck] = useState<ListeningCheck | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const understood = sentences.filter((s) => isUnderstood(stats, s.id)).length;

  // Be quiet when the page is left.
  useEffect(() => () => stopSpeaking(), []);

  function play(rate: number) {
    speak(learned, { rate });
    if (!check) input.current?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (check || typed.trim() === "") return;
    const result = checkSentence(typed, learned, course);
    setCheck(result);
    setStats({ ...stats, [sentence.id]: { best: Math.max(result.percent, stats[sentence.id]?.best ?? 0), at: Date.now() } });
    recordAnswer({ moduleId: "listening", correct: result.passed, detail: { question: meaning, answer: learned, given: typed.trim() } });
  }

  function chooseLevel(choice: Level[] | null) {
    stopSpeaking();
    level.choose(choice);
    const levels = choice ?? getLevelFilter();
    setSentence(pickSentence(atLevels(getSentences(course), levels), stats, levels));
    setTyped("");
    setCheck(null);
  }

  function next() {
    const following = pickSentence(sentences, stats, level.levels, sentence.id);
    setSentence(following);
    setTyped("");
    setCheck(null);
    speak(pairIn(following, course).learned, { rate: NORMAL_RATE });
    input.current?.focus();
  }

  function insert(letter: string) {
    const field = input.current;
    const start = field?.selectionStart ?? typed.length;
    const end = field?.selectionEnd ?? typed.length;
    setTyped(typed.slice(0, start) + letter + typed.slice(end));
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(start + 1, start + 1);
    });
  }

  return (
    <div>
      <LevelPicker choice={level.choice} onChange={chooseLevel} />
      <p className="on-backdrop mb-3 w-fit text-sm font-bold">
        {understood === sentences.length
          ? t("🏆 All {total} sentences understood", { total: sentences.length })
          : t("{n} of {total} sentences understood", { n: understood, total: sentences.length })}
      </p>

      <Card className="sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => play(NORMAL_RATE)}>{t("🔊 Play sentence")}</Button>
          <Button variant="secondary" onClick={() => play(SLOWLY)}>{t("🐢 Play slowly")}</Button>
          <span className="glass-inset ml-auto rounded-full px-2.5 py-0.5 text-sm font-bold">{sentence.level}</span>
        </div>

        <form onSubmit={submit} className="mt-6">
          <label htmlFor="heard" className="font-bold">{t("What did you hear?")}</label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="heard"
              ref={input}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              readOnly={check !== null}
              lang={course}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className={`glass-field min-w-0 flex-1 rounded-xl border-2 px-4 py-3 text-lg outline-none ${
                !check
                  ? "border-stone-300 focus:border-amber-500 dark:border-stone-700"
                  : check.passed
                    ? "border-emerald-500"
                    : "border-rose-500"
              }`}
            />
            {!check && (
              <Button type="submit" disabled={typed.trim() === ""}>{t("Check")}</Button>
            )}
          </div>
          {!check && letters.length > 0 && (
            <div className="mt-2 flex gap-2">
              {letters.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => insert(letter)}
                  aria-label={t("Insert {letter}", { letter })}
                  className="glass-field min-h-11 flex-1 rounded-lg border border-stone-300 text-lg font-semibold dark:border-white/20"
                >
                  {letter}
                </button>
              ))}
            </div>
          )}
        </form>

        <div aria-live="polite">
          {check && (
            <div className="mt-5 border-t border-stone-300 pt-5 dark:border-white/15">
              <p className={`font-bold ${check.passed ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
                {check.percent === 100 ? `${courseInfo().perfect} ` : check.passed ? `${courseInfo().wellDone} ` : ""}
                {t("{percent}% of the words right", { percent: check.percent })}
              </p>
              <p lang={course} className="mt-2 text-2xl leading-snug font-bold">
                {check.words.map((word, i) => (
                  <span key={i}>
                    {i > 0 && " "}
                    {word.right ? (
                      word.text
                    ) : (
                      <mark className="bg-transparent text-rose-700 underline decoration-2 underline-offset-4 dark:text-rose-400">{word.text}</mark>
                    )}
                  </span>
                ))}
              </p>
              <p lang={otherLanguage(course)} className="mt-1 text-stone-700 dark:text-stone-300">{meaning}</p>
              {check.percent < 100 && (
                <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">{t("Listen again and follow the underlined words.")}</p>
              )}
            </div>
          )}
        </div>
        {check && (
          <Button className="mt-4 w-full sm:w-auto" onClick={next} autoFocus>{t("Next sentence")}</Button>
        )}
      </Card>
    </div>
  );
}
