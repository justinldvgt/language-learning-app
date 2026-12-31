/**
 * The four exercise types as small, self-contained screens.
 * Each one shows a question, reports the answer with `onAnswer`, then shows feedback
 * (🔊, example, 💡 grammar note) and waits for "Next". Used by MixedRound.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { AnswerCheck } from "../answers.ts";
import { getAllWords, type Article, type Word } from "../content/index.ts";
import { courseInfo, getCourse, languagesOf, type Direction } from "../course.ts";
import { pickDistractors } from "../distractors.ts";
import { getGrammarNotes, type Mistake } from "../grammar.ts";
import { shuffle } from "../random.ts";
import { Button } from "../ui/Button.tsx";
import { AnswerMark } from "../ui/AnswerMark.tsx";
import { ExampleSentence } from "../ui/ExampleSentence.tsx";
import { GrammarNote } from "../ui/GrammarNote.tsx";
import { SpeakButton } from "../ui/SpeakButton.tsx";
import { bareText, checkTyped, learnText, meaningText, textIn } from "../words.ts";
import { languageName, t } from "../i18n/index.ts";

export type ExerciseProps = {
  word: Word;
  /** Words to take wrong options from (multiple choice). */
  pool: Word[];
  direction: Direction;
  isLast: boolean;
  /** Called once, when the learner has answered. */
  onAnswer: (correct: boolean, given: string) => void;
  onNext: () => void;
};

/** Number keys 1, 2, 3 … pick an option (ignored while typing in a field). */
function useNumberKeys(count: number, onPick: (index: number) => void, active: boolean) {
  const pick = useRef(onPick);
  pick.current = onPick;
  useEffect(() => {
    if (!active) return;
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey || event.altKey) return;
      const index = Number(event.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < count) pick.current(index);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, active]);
}

const OK = "text-emerald-600 dark:text-emerald-400";
const BAD = "text-rose-600 dark:text-rose-400";

/** The question box. */
function Prompt({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl glass p-6 text-center">
      <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">{label}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

/** Feedback after answering: result, 🔊, example, grammar note and the Next button. */
function Feedback(props: { correct: boolean; message: string; word: Word; notes: string[]; isLast: boolean; onNext: () => void }) {
  const { correct, message, word, notes, isLast, onNext } = props;
  return (
    <div className="space-y-3" aria-live="polite">
      <div className="on-backdrop py-3 text-center">
        <p className={`flex items-center justify-center gap-2 font-semibold ${correct ? OK : BAD}`}>
          <span>{message}</span>
          <SpeakButton text={learnText(word)} size="sm" />
        </p>
        <ExampleSentence word={word} className="mt-2" />
      </div>
      <GrammarNote notes={notes} />
      <Button className="w-full" onClick={onNext} autoFocus>
        {isLast ? t("See results") : t("Next")}
      </Button>
    </div>
  );
}

/** Flashcard: see the word, think, show the answer, rate yourself. */
export function FlipExercise({ word, isLast, onAnswer, onNext }: ExerciseProps) {
  const [shown, setShown] = useState(false);
  return (
    <div className="space-y-4">
      <Prompt label={t("Do you know it?")}>
        <p className="flex items-center justify-center gap-3 text-3xl font-bold">
          {learnText(word)} <SpeakButton text={learnText(word)} />
        </p>
        {shown && (
          <>
            <p className="mt-3 text-xl">{meaningText(word)}</p>
            <ExampleSentence word={word} className="mt-2" />
          </>
        )}
      </Prompt>
      {shown && <GrammarNote notes={getGrammarNotes(word)} />}
      {!shown ? (
        <Button className="w-full" onClick={() => setShown(true)} autoFocus>{t("Show answer")}</Button>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Button
            className="bg-rose-600 text-white"
            onClick={() => {
              onAnswer(false, t("didn't know"));
              onNext();
            }}
          >{t("Didn't know")}</Button>
          <Button
            className="bg-emerald-700 text-white"
            onClick={() => {
              onAnswer(true, meaningText(word));
              onNext();
            }}
          >
            {isLast ? t("Knew it · results") : t("Knew it")}
          </Button>
        </div>
      )}
    </div>
  );
}

const ARTICLES: Article[] = ["der", "die", "das"];
const ARTICLE_BUTTONS: Record<Article, string> = {
  der: "bg-blue-600 text-white",
  die: "bg-rose-600 text-white",
  das: "bg-emerald-700 text-white",
};

/** der, die or das? */
export function ArticleExercise({ word, isLast, onAnswer, onNext }: ExerciseProps) {
  const [chosen, setChosen] = useState<Article | null>(null);
  const correct = chosen === word.article;

  function choose(article: Article) {
    if (chosen) return;
    setChosen(article);
    onAnswer(article === word.article, article);
  }
  useNumberKeys(ARTICLES.length, (i) => choose(ARTICLES[i]), chosen === null);

  return (
    <div className="space-y-4">
      <Prompt label={t("der, die or das?")}>
        <p className="text-3xl font-bold">
          {chosen ? word.article : "___"} {bareText(word)}
        </p>
        <p className="mt-1 text-stone-500">{word.english}</p>
      </Prompt>
      <div className="grid grid-cols-3 gap-3">
        {ARTICLES.map((article) => (
          <Button
            key={article}
            onClick={() => choose(article)}
            disabled={chosen !== null && article !== chosen && article !== word.article}
            className={`min-h-14 text-lg ${ARTICLE_BUTTONS[article]} ${chosen && article === word.article ? "ring-4 ring-amber-300" : ""}`}
          >
            {article}
            <span className="sr-only">{" "}{t("(key {article})", { article: ARTICLES.indexOf(article) + 1 })}</span>
          </Button>
        ))}
      </div>
      {chosen && (
        <Feedback
          correct={correct}
          message={correct ? courseInfo().right : t("Not quite: it's {word}.", { word: learnText(word) })}
          word={word}
          notes={getGrammarNotes(word, { mistake: correct ? undefined : "article" })}
          isLast={isLast}
          onNext={onNext}
        />
      )}
    </div>
  );
}

/** Pick the right translation out of four. */
export function ChoiceExercise({ word, pool, direction, isLast, onAnswer, onNext }: ExerciseProps) {
  const [chosen, setChosen] = useState<Word | null>(null);
  const options = useMemo(() => shuffle([word, ...pickDistractors(word, pool)]), [word, pool]);
  const [askIn, answerIn] = languagesOf(direction);
  const isLearnedShown = askIn === getCourse();
  const text = (w: Word) => textIn(answerIn, w);
  const correct = chosen?.key === word.key;

  function choose(option: Word) {
    if (chosen) return;
    setChosen(option);
    onAnswer(option.key === word.key, text(option));
  }
  useNumberKeys(options.length, (i) => choose(options[i]), chosen === null);

  return (
    <div className="space-y-4">
      <Prompt label={isLearnedShown ? t("What does this mean?") : t("How do you say this in {language}?", { language: languageName(answerIn) })}>
        <p className="flex items-center justify-center gap-3 text-3xl font-bold">
          {textIn(askIn, word)}
          {isLearnedShown && <SpeakButton text={learnText(word)} />}
        </p>
      </Prompt>
      <div className="grid gap-2">
        {options.map((option) => (
          <Button
            key={option.key}
            variant="secondary"
            onClick={() => choose(option)}
            className={`flex items-center text-left ${
              !chosen
                ? ""
                : option.key === word.key
                  ? "!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950"
                  : option.key === chosen.key
                    ? "!border-rose-500 !bg-rose-50 dark:!bg-rose-950"
                    : "opacity-50"
            }`}
          >
            <span className="mr-2 hidden text-xs text-stone-400 sm:inline">{options.indexOf(option) + 1}</span>
            <span className="min-w-0 flex-1">{text(option)}</span>
            {chosen && option.key === word.key && <AnswerMark correct />}
            {!correct && chosen?.key === option.key && <AnswerMark correct={false} />}
          </Button>
        ))}
      </div>
      {chosen && (
        <Feedback
          correct={correct}
          message={correct ? courseInfo().right : t("Not quite: {word} = {word2}", { word: learnText(word), word2: meaningText(word) })}
          word={word}
          notes={getGrammarNotes(word, { mistake: correct ? undefined : "other" })}
          isLast={isLast}
          onNext={onNext}
        />
      )}
    </div>
  );
}

const MISTAKE_FOR: Record<AnswerCheck["verdict"], Mistake | undefined> = {
  correct: undefined,
  typo: "spelling",
  "wrong-article": "article",
  wrong: "other",
};

/** See the meaning, type the word. */
export function TypeExercise({ word, isLast, onAnswer, onNext }: ExerciseProps) {
  const [typed, setTyped] = useState("");
  const [check, setCheck] = useState<AnswerCheck | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const course = getCourse();
  useEffect(() => input.current?.focus(), []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (check || typed.trim() === "") return;
    const result = checkTyped(typed, word, getAllWords());
    setCheck(result);
    onAnswer(result.isCorrect, typed);
  }

  function insert(letter: string) {
    if (check) return;
    setTyped(typed + letter);
    input.current?.focus();
  }

  const messages: Record<AnswerCheck["verdict"], string> = {
    correct: `${courseInfo().right}${check?.taughtWord ? t(" You can also say: {taughtWord}", { taughtWord: check.taughtWord }) : ""}`,
    typo: t("Almost! Check the spelling: {expected}", { expected: check?.expected ?? "" }),
    "wrong-article": t("Right word, wrong article: {expected}", { expected: check?.expected ?? "" }),
    wrong: t("The answer is: {expected}", { expected: check?.expected ?? "" }),
  };

  return (
    <div className="space-y-4">
      <Prompt label={t("Type in {language} · {type}", { type: t(word.type) })}>
        <p className="text-3xl font-bold">{meaningText(word)}</p>
        {courseInfo().articles.length > 0 && word.type === "noun" && <p className="mt-1 text-sm text-stone-500">{t("Add the article if you know it.")}</p>}
      </Prompt>
      <form onSubmit={submit} className="space-y-2">
        <input
          ref={input}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          readOnly={check !== null}
          lang={course}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={t("Your answer in {language}")}
          placeholder={t("Type the {language} word…")}
          className={`w-full rounded-xl border-2 glass-field px-4 py-3 text-lg outline-none ${
            !check ? "border-stone-300 focus:border-amber-500 dark:border-stone-700" : check.isCorrect ? "border-emerald-500" : "border-rose-500"
          }`}
        />
        {!check && (
          <>
            {courseInfo().letters.length > 0 && <div className="flex gap-2">
              {courseInfo().letters.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => insert(letter)}
                  className="min-h-11 flex-1 rounded-lg border border-stone-300 glass-field text-lg font-semibold dark:border-white/20"
                >
                  {letter}
                </button>
              ))}
            </div>}
            <Button type="submit" className="w-full" disabled={typed.trim() === ""}>{t("Check")}</Button>
          </>
        )}
      </form>
      {check && (
        <Feedback
          correct={check.isCorrect}
          message={messages[check.verdict]}
          word={word}
          notes={getGrammarNotes(word, { mistake: check.taughtWord ? undefined : MISTAKE_FOR[check.verdict] })}
          isLast={isLast}
          onNext={onNext}
        />
      )}
    </div>
  );
}
