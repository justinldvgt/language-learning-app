/**
 * The four exercise types as small, self-contained screens.
 * Each one shows a question, reports the answer with `onAnswer`, then shows feedback
 * (🔊, example, 💡 grammar note) and waits for "Next". Used by MixedRound.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { checkGermanAnswer, type AnswerCheck } from "../answers.ts";
import { withArticle, type Article, type Word } from "../content/index.ts";
import { pickDistractors } from "../distractors.ts";
import { getGrammarNotes, type Mistake } from "../grammar.ts";
import { shuffle } from "../random.ts";
import { Button } from "../ui/Button.tsx";
import { ExampleSentence } from "../ui/ExampleSentence.tsx";
import { GrammarNote } from "../ui/GrammarNote.tsx";
import { SpeakButton } from "../ui/SpeakButton.tsx";

export type ExerciseProps = {
  word: Word;
  /** Words to take wrong options from (multiple choice). */
  pool: Word[];
  direction: "de-en" | "en-de";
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
    <div className="rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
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
      <div className="text-center">
        <p className={`flex items-center justify-center gap-2 font-semibold ${correct ? OK : BAD}`}>
          <span>{message}</span>
          <SpeakButton text={withArticle(word)} size="sm" />
        </p>
        <ExampleSentence example={word.example} className="mt-2" />
      </div>
      <GrammarNote notes={notes} />
      <Button className="w-full" onClick={onNext} autoFocus>
        {isLast ? "See results" : "Next"}
      </Button>
    </div>
  );
}

/** Flashcard: see the German, think, show the answer, rate yourself. */
export function FlipExercise({ word, isLast, onAnswer, onNext }: ExerciseProps) {
  const [shown, setShown] = useState(false);
  return (
    <div className="space-y-4">
      <Prompt label="Do you know it?">
        <p className="flex items-center justify-center gap-3 text-3xl font-bold">
          {withArticle(word)} <SpeakButton text={withArticle(word)} />
        </p>
        {shown && (
          <>
            <p className="mt-3 text-xl">{word.english}</p>
            <ExampleSentence example={word.example} className="mt-2" />
          </>
        )}
      </Prompt>
      {shown && <GrammarNote notes={getGrammarNotes(word)} />}
      {!shown ? (
        <Button className="w-full" onClick={() => setShown(true)} autoFocus>
          Show answer
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Button
            className="bg-rose-600 text-white hover:bg-rose-500"
            onClick={() => {
              onAnswer(false, "didn't know");
              onNext();
            }}
          >
            Didn't know
          </Button>
          <Button
            className="bg-emerald-600 text-white hover:bg-emerald-500"
            onClick={() => {
              onAnswer(true, word.english);
              onNext();
            }}
          >
            {isLast ? "Knew it · results" : "Knew it"}
          </Button>
        </div>
      )}
    </div>
  );
}

const ARTICLES: Article[] = ["der", "die", "das"];
const ARTICLE_BUTTONS: Record<Article, string> = {
  der: "bg-sky-600 text-white hover:bg-sky-500",
  die: "bg-rose-600 text-white hover:bg-rose-500",
  das: "bg-emerald-600 text-white hover:bg-emerald-500",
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
      <Prompt label="der, die or das?">
        <p className="text-3xl font-bold">
          {chosen ? word.article : "___"} {word.german}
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
            <span className="sr-only"> (key {ARTICLES.indexOf(article) + 1})</span>
          </Button>
        ))}
      </div>
      {chosen && (
        <Feedback
          correct={correct}
          message={correct ? "Richtig! ✓" : `Not quite: it's ${withArticle(word)}.`}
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
  const text = (w: Word) => (direction === "de-en" ? w.english : withArticle(w));
  const correct = chosen?.key === word.key;

  function choose(option: Word) {
    if (chosen) return;
    setChosen(option);
    onAnswer(option.key === word.key, text(option));
  }
  useNumberKeys(options.length, (i) => choose(options[i]), chosen === null);

  return (
    <div className="space-y-4">
      <Prompt label={direction === "de-en" ? "What does this mean?" : "How do you say this in German?"}>
        <p className="flex items-center justify-center gap-3 text-3xl font-bold">
          {direction === "de-en" ? withArticle(word) : word.english}
          {direction === "de-en" && <SpeakButton text={withArticle(word)} />}
        </p>
      </Prompt>
      <div className="grid gap-2">
        {options.map((option) => (
          <Button
            key={option.key}
            variant="secondary"
            onClick={() => choose(option)}
            className={`text-left ${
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
            {text(option)}
          </Button>
        ))}
      </div>
      {chosen && (
        <Feedback
          correct={correct}
          message={correct ? "Richtig! ✓" : `Not quite: ${withArticle(word)} = ${word.english}`}
          word={word}
          notes={getGrammarNotes(word, { mistake: correct ? undefined : "other" })}
          isLast={isLast}
          onNext={onNext}
        />
      )}
    </div>
  );
}

const SPECIAL_LETTERS = ["ä", "ö", "ü", "ß"];
const MISTAKE_FOR: Record<AnswerCheck["verdict"], Mistake | undefined> = {
  correct: undefined,
  typo: "spelling",
  "wrong-article": "article",
  wrong: "other",
};

/** See the English, type the German. */
export function TypeExercise({ word, isLast, onAnswer, onNext }: ExerciseProps) {
  const [typed, setTyped] = useState("");
  const [check, setCheck] = useState<AnswerCheck | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (check || typed.trim() === "") return;
    const result = checkGermanAnswer(typed, word);
    setCheck(result);
    onAnswer(result.isCorrect, typed);
  }

  function insert(letter: string) {
    if (check) return;
    setTyped(typed + letter);
    input.current?.focus();
  }

  const messages: Record<AnswerCheck["verdict"], string> = {
    correct: "Richtig! ✓",
    typo: `Almost! Check the spelling: ${check?.expected}`,
    "wrong-article": `Right word, wrong article: ${check?.expected}`,
    wrong: `The answer is: ${check?.expected}`,
  };

  return (
    <div className="space-y-4">
      <Prompt label={`Type in German · ${word.type}`}>
        <p className="text-3xl font-bold">{word.english}</p>
        {word.type === "noun" && <p className="mt-1 text-sm text-stone-500">Add the article if you know it.</p>}
      </Prompt>
      <form onSubmit={submit} className="space-y-2">
        <input
          ref={input}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          readOnly={check !== null}
          lang="de"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Your answer in German"
          placeholder="Type the German word…"
          className={`w-full rounded-xl border-2 bg-white px-4 py-3 text-lg outline-none dark:bg-stone-900 ${
            !check ? "border-stone-300 focus:border-amber-500 dark:border-stone-700" : check.isCorrect ? "border-emerald-500" : "border-rose-500"
          }`}
        />
        {!check && (
          <>
            <div className="flex gap-2">
              {SPECIAL_LETTERS.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => insert(letter)}
                  className="min-h-11 flex-1 rounded-lg border border-stone-300 bg-white text-lg font-semibold hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800"
                >
                  {letter}
                </button>
              ))}
            </div>
            <Button type="submit" className="w-full" disabled={typed.trim() === ""}>
              Check
            </Button>
          </>
        )}
      </form>
      {check && (
        <Feedback
          correct={check.isCorrect}
          message={messages[check.verdict]}
          word={word}
          notes={getGrammarNotes(word, { mistake: MISTAKE_FOR[check.verdict] })}
          isLast={isLast}
          onNext={onNext}
        />
      )}
    </div>
  );
}
