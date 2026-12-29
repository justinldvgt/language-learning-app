import { useEffect, useRef, useState, type FormEvent } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { courseInfo, getLessonCourse, otherLanguage } from "../../core/course.ts";
import { getLevelFilter } from "../../core/settings.ts";
import { isSpeechSupported, NORMAL_RATE, speak, stopSpeaking } from "../../core/speech.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { checkSentence, isUnderstood, pickSentence, type ListeningCheck, type ListeningStats } from "./check.ts";
import { getSentences } from "./courseSentences.ts";
import type { Sentence } from "./sentences.ts";
import { t } from "../../core/i18n/index.ts";

const SLOWLY = 0.55;
const SPECIAL_LETTERS = { de: ["ä", "ö", "ü", "ß"], en: [] };

/** Play a sentence, type it, see which words were right, go on to the next one. */
export default function ListeningPage() {
  const course = getLessonCourse();
  const sentences = getSentences(course);
  const [stats, setStats] = useStoredState<ListeningStats>("listening:stats", {});
  const [sentence, setSentence] = useState<Sentence>(() => pickSentence(sentences, stats, getLevelFilter()));
  const [typed, setTyped] = useState("");
  const [check, setCheck] = useState<ListeningCheck | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const understood = sentences.filter((s) => isUnderstood(stats, s.id)).length;

  // Be quiet when the page is left.
  useEffect(() => () => stopSpeaking(), []);

  function play(rate: number) {
    speak(sentence[course], { rate });
    if (!check) input.current?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (check || typed.trim() === "") return;
    const result = checkSentence(typed, sentence[course], course);
    setCheck(result);
    setStats({ ...stats, [sentence.id]: { best: Math.max(result.percent, stats[sentence.id]?.best ?? 0), at: Date.now() } });
    recordAnswer({ moduleId: "listening", correct: result.passed, detail: { question: sentence[otherLanguage(course)], answer: sentence[course], given: typed.trim() } });
  }

  function next() {
    const following = pickSentence(sentences, stats, getLevelFilter(), sentence.id);
    setSentence(following);
    setTyped("");
    setCheck(null);
    speak(following[course], { rate: NORMAL_RATE });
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

  const header = (
    <PageHeader
      icon="👂"
      title={t("Listening")}
      description={t("Play the sentence, then **type exactly what you hear**. Capital letters and punctuation don't count.")}
    />
  );

  if (!isSpeechSupported()) {
    return (
      <div>
        {header}
        <Card>{t("This browser can't speak {language} aloud. Try Chrome, Edge or Safari.")}</Card>
      </div>
    );
  }

  return (
    <div>
      {header}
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
          {!check && SPECIAL_LETTERS[course].length > 0 && (
            <div className="mt-2 flex gap-2">
              {SPECIAL_LETTERS[course].map((letter) => (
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
              <p lang={otherLanguage(course)} className="mt-1 text-stone-700 dark:text-stone-300">{sentence[otherLanguage(course)]}</p>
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

      <p className="on-backdrop mt-4 text-sm">{t("The voice comes from your device. If you hear nothing or the accent sounds wrong, add a voice for {language} in your device's speech settings.")}</p>
    </div>
  );
}
