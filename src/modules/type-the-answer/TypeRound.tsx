import { useRef, useState, type FormEvent } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { askedFor } from "../../core/history.ts";
import { courseInfo, getCourse } from "../../core/course.ts";
import type { AnswerCheck } from "../../core/answers.ts";
import { getAllWords, type Word } from "../../core/content/index.ts";
import { loadQuizStats, recordQuizResult } from "../../core/quizStats.ts";
import { Button } from "../../core/ui/Button.tsx";
import { getGrammarNotes, type Mistake } from "../../core/grammar.ts";
import { ExampleSentence } from "../../core/ui/ExampleSentence.tsx";
import { GrammarNote } from "../../core/ui/GrammarNote.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { checkTyped, meaningText } from "../../core/words.ts";
import { t } from "../../core/i18n/index.ts";

export type TypeAnswer = { word: Word; typed: string; check: AnswerCheck };

type TypeRoundProps = {
  questions: Word[];
  statsKey: string;
  onFinish: (answers: TypeAnswer[]) => void;
  onQuit: () => void;
};

/** Feedback text and color per verdict. */
function feedback(check: AnswerCheck): { text: string; className: string } {
  switch (check.verdict) {
    case "correct":
      return {
        text: `${courseInfo().right}${check.taughtWord ? t(" You can also say: {taughtWord}", { taughtWord: check.taughtWord }) : ""}`,
        className: "text-emerald-600 dark:text-emerald-400",
      };
    case "typo":
      return { text: t("Almost! Check the spelling: {expected}", { expected: check.expected }), className: "text-amber-600 dark:text-amber-400" };
    case "wrong-article":
      return { text: t("Right word, wrong article: {expected}", { expected: check.expected }), className: "text-rose-600 dark:text-rose-400" };
    case "wrong":
      return { text: t("The answer is: {expected}", { expected: check.expected }), className: "text-rose-600 dark:text-rose-400" };
  }
}

/**
 * One type-the-answer round: the meaning is shown, the learner types the word in the language they learn.
 * Enter checks the answer; Enter again goes to the next question.
 */
export function TypeRound({ questions, statsKey, onFinish, onQuit }: TypeRoundProps) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [check, setCheck] = useState<AnswerCheck | null>(null);
  const [answers, setAnswers] = useState<TypeAnswer[]>([]);
  const stats = useRef(loadQuizStats(statsKey));
  const input = useRef<HTMLInputElement>(null);

  const word = questions[index];
  const course = getCourse();
  const { articles, letters } = courseInfo();
  const isLast = index + 1 >= questions.length;

  function next() {
    if (isLast) {
      onFinish(answers);
      return;
    }
    setIndex(index + 1);
    setTyped("");
    setCheck(null);
    input.current?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (check) return next(); // second Enter = next question
    if (typed.trim() === "") return;
    const result = checkTyped(typed, word, getAllWords());
    setCheck(result);
    setAnswers([...answers, { word, typed, check: result }]);
    stats.current = recordQuizResult(statsKey, stats.current, word.key, result.isCorrect);
    recordAnswer({ moduleId: "type-the-answer", correct: result.isCorrect, wordKey: word.key, detail: askedFor(course, word, typed.trim()) });
  }

  /** Inserts a special letter (ä, å …) at the cursor position. */
  function insertLetter(letter: string) {
    const field = input.current;
    if (!field || check) return;
    const start = field.selectionStart ?? typed.length;
    const end = field.selectionEnd ?? typed.length;
    setTyped(typed.slice(0, start) + letter + typed.slice(end));
    // Put the cursor after the inserted letter once React has updated the field.
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + 1, start + 1);
    });
  }

  const shownFeedback = check ? feedback(check) : null;
  // Which kind of mistake to explain (none if exactly right).
  const MISTAKES: Record<AnswerCheck["verdict"], Mistake | undefined> = {
    correct: undefined,
    typo: "spelling",
    "wrong-article": "article",
    wrong: "other",
  };
  // The notes are about the taught word, so mistakes in a synonym get no explanation.
  const notes = check ? getGrammarNotes(word, { mistake: check.taughtWord ? undefined : MISTAKES[check.verdict] }) : [];

  return (
    <div className="space-y-5">
      <p className="on-backdrop w-fit text-sm text-stone-500 tabular-nums">{t("Question {index} of {questions}", { index: index + 1, questions: questions.length })}</p>

      <div className="rounded-3xl glass p-8 text-center">
        <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">{t("Type in {language} · {type}", { type: t(word.type) })}</p>
        <p className="mt-2 text-3xl font-bold">{meaningText(word)}</p>
        {articles.length > 0 && word.type === "noun" && (
          <p className="mt-1 text-sm text-stone-500">{t("Add the article if you know it ({articles}).", { articles: articles.join("/") })}</p>
        )}

        <div aria-live="polite" className="mt-3 min-h-6">
          {shownFeedback && check && (
            <>
              <p className={`flex items-center justify-center gap-2 font-semibold ${shownFeedback.className}`}>
                <span>{shownFeedback.text}</span>
                <SpeakButton text={check.verdict === "correct" ? (check.taughtWord ?? check.expected) : check.expected} size="sm" />
              </p>
              <ExampleSentence word={word} className="mt-2" />
            </>
          )}
        </div>
      </div>

      <GrammarNote notes={notes} />

      <form onSubmit={submit} className="space-y-3">
        <input
          ref={input}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          readOnly={check !== null}
          autoFocus
          lang={course}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={t("Your answer in {language}")}
          placeholder={t("Type the {language} word…")}
          className={`w-full rounded-xl border-2 glass-field px-4 py-3 text-lg outline-none ${
            check === null
              ? "border-stone-300 focus:border-amber-500 dark:border-stone-700"
              : check.isCorrect
                ? "border-emerald-500"
                : "border-rose-500"
          }`}
        />

        {/* Buttons for letters that English keyboards don't have */}
        {letters.length > 0 && <div className="flex gap-2">
          {letters.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => insertLetter(letter)}
              disabled={check !== null}
              aria-label={t("Insert {letter}", { letter })}
              className="min-h-11 flex-1 rounded-lg border border-stone-300 glass-field text-lg font-semibold disabled:opacity-40 dark:border-white/20"
            >
              {letter}
            </button>
          ))}
        </div>}

        <Button type="submit" className="w-full" disabled={check === null && typed.trim() === ""}>
          {check === null ? t("Check") : isLast ? t("See results") : t("Next")}
        </Button>
      </form>

      <div className="on-backdrop flex items-center justify-between text-sm text-stone-500">
        <button type="button" onClick={onQuit} className="underline-offset-2 hover:underline">{t("End round")}</button>
        {course === "de" && <span>{t("ae / oe / ue / ss work too")}</span>}
        {course === "sv" && <span>{t("a and o for å, ä, ö count as right")}</span>}
      </div>
    </div>
  );
}
