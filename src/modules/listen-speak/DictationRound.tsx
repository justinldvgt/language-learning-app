import { useEffect, useRef, useState, type FormEvent } from "react";
import { recordAnswer } from "../../core/activity.ts";
import type { AnswerCheck } from "../../core/answers.ts";
import type { Word } from "../../core/content/index.ts";
import { courseInfo, getCourse } from "../../core/course.ts";
import { askedFor } from "../../core/history.ts";
import { checkDictation, meaningText, sayText } from "../../core/words.ts";
import { getGrammarNotes } from "../../core/grammar.ts";
import { speak } from "../../core/speech.ts";
import { Button } from "../../core/ui/Button.tsx";
import { ExampleSentence } from "../../core/ui/ExampleSentence.tsx";
import { GrammarNote } from "../../core/ui/GrammarNote.tsx";
import { RoundSummary } from "../../core/ui/RoundSummary.tsx";
import { Progress } from "./Progress.tsx";
import { t } from "../../core/i18n/index.ts";

type Props = { words: Word[]; onBack: () => void; onRestart: () => void };
type Result = { word: Word; given: string; correct: boolean };

const SPECIAL_LETTERS = ["ä", "ö", "ü", "ß"];

/** Dictation: the word is spoken, the learner types what they heard. */
export function DictationRound({ words, onBack, onRestart }: Props) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [check, setCheck] = useState<AnswerCheck | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const word = words[index];
  const done = index >= words.length;
  const course = getCourse();

  // Say each new word once, automatically.
  useEffect(() => {
    if (!done) speak(sayText(word), { rate: 0.85 });
    input.current?.focus();
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  if (done) {
    const mistakes = results.filter((r) => !r.correct);
    return (
      <RoundSummary
        score={results.length - mistakes.length}
        total={results.length}
        mistakes={mistakes.map((r) => ({ key: r.word.key, answer: sayText(r.word), given: r.given }))}
        onPlayAgain={onRestart}
        onBack={onBack}
        backLabel={t("Back")}
      />
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (check) {
      next();
      return;
    }
    if (typed.trim() === "") return;
    // The article is optional, so a noun is accepted with or without it.
    const result = checkDictation(typed, word);
    setCheck(result);
    setResults([...results, { word, given: typed, correct: result.isCorrect }]);
    recordAnswer({ moduleId: "listen-speak", correct: result.isCorrect, wordKey: word.key, detail: askedFor(course, word, typed.trim()) });
  }

  function next() {
    setIndex(index + 1);
    setTyped("");
    setCheck(null);
  }

  return (
    <div className="space-y-4">
      <Progress index={index} total={words.length} label={t("🎧 Listen & type")} />
      <div className="rounded-3xl glass p-6 text-center">
        <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">{t("What do you hear?")}</p>
        <div className="mt-3 flex justify-center gap-3">
          <Button onClick={() => speak(sayText(word), { rate: 0.85 })} aria-label={t("Play again")}>{t("🔊 Play")}</Button>
          <Button variant="secondary" onClick={() => speak(sayText(word), { rate: 0.55 })} aria-label={t("Play slowly")}>{t("🐢 Slow")}</Button>
        </div>
        {check && (
          <div className="mt-4">
            <p className="text-2xl font-bold">{sayText(word)}</p>
            <p className="text-stone-500">{meaningText(word)}</p>
          </div>
        )}
      </div>

      <form onSubmit={submit} className="space-y-2">
        <input
          ref={input}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          readOnly={check !== null}
          lang={course}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={t("What you heard, in {language}")}
          placeholder={t("Type what you hear…")}
          className={`w-full rounded-xl border-2 glass-field px-4 py-3 text-lg outline-none ${
            !check ? "border-stone-300 focus:border-amber-500 dark:border-stone-700" : check.isCorrect ? "border-emerald-500" : "border-rose-500"
          }`}
        />
        {!check ? (
          <>
            {course === "de" && <div className="flex gap-2">
              {SPECIAL_LETTERS.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    setTyped(typed + letter);
                    input.current?.focus();
                  }}
                  className="min-h-11 flex-1 rounded-lg border border-stone-300 glass-field text-lg font-semibold dark:border-white/20"
                >
                  {letter}
                </button>
              ))}
            </div>}
            <Button type="submit" className="w-full" disabled={typed.trim() === ""}>{t("Check")}</Button>
          </>
        ) : (
          <div className="space-y-3" aria-live="polite">
            <p className={`on-backdrop text-center font-semibold ${check.isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
              {check.verdict === "correct" ? courseInfo().right : check.verdict === "typo" ? t("Almost! It's spelled {expected}", { expected: check.expected }) : t("It was: {expected}", { expected: check.expected })}
            </p>
            <ExampleSentence word={word} className="on-backdrop" />
            <GrammarNote notes={getGrammarNotes(word, { mistake: check.isCorrect ? undefined : "spelling" })} />
            <Button type="submit" className="w-full" autoFocus>
              {index + 1 >= words.length ? t("See results") : t("Next")}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
