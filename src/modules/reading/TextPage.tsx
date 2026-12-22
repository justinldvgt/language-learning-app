import { useEffect, useState } from "react";
import { Link } from "react-router";
import { recordAnswer } from "../../core/activity.ts";
import { saveResult } from "../../core/bestResults.ts";
import { shuffle } from "../../core/random.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { HearButton } from "./HearButton.tsx";
import { minutesFor, type ReadingQuestion, type ReadingText } from "./texts.ts";

type Props = { text: ReadingText; next: ReadingText | undefined; bestKey: string };

const newQuestions = (text: ReadingText) => text.questions.map((q) => ({ ...q, options: shuffle(q.options), answer: q.options[0] }));

/** One text: German paragraphs with a glossary beside them (below on phones), then the three questions. */
export function TextPage({ text, next, bestKey }: Props) {
  const [questions, setQuestions] = useState(() => newQuestions(text));
  /** The chosen option per question. */
  const [chosen, setChosen] = useState<Record<number, string>>({});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const total = questions.length;
  const countCorrect = (answers: Record<number, string>) => questions.filter((q, i) => answers[i] === q.answer).length;
  const finished = Object.keys(chosen).length === total;
  const correct = countCorrect(chosen);

  function choose(index: number, option: string) {
    if (chosen[index] !== undefined) return;
    const answers = { ...chosen, [index]: option };
    setChosen(answers);
    const { question, answer } = questions[index];
    recordAnswer({ moduleId: "reading", correct: option === answer, detail: { question: `${text.title}: ${question}`, answer, given: option } });
    if (Object.keys(answers).length === total) saveResult(bestKey, text.id, { correct: countCorrect(answers), total });
  }

  function restart() {
    setQuestions(newQuestions(text));
    setChosen({});
    window.scrollTo(0, 0);
  }

  return (
    <div className="lg:-mx-36">
      <Link to="/reading" className="on-backdrop mb-3 inline-block text-sm font-medium underline-offset-2 hover:underline">
        ← All texts
      </Link>
      <div lang="de">
        <PageHeader icon="📰" title={text.title} />
      </div>
      <p className="on-backdrop -mt-2 mb-4 w-fit text-sm font-bold">
        Level {text.level} · about {minutesFor(text)} min
      </p>

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Card className="space-y-6 sm:p-6">
          {text.paragraphs.map((paragraph) => (
            <div key={paragraph}>
              <p lang="de" className="text-lg leading-relaxed">
                {paragraph}
              </p>
              <HearButton text={paragraph} />
            </div>
          ))}
        </Card>

        <Card className="sm:p-6">
          <h2 className="text-xl font-extrabold">Glossary</h2>
          <ul className="mt-2 divide-y divide-stone-300 dark:divide-white/15">
            {text.glossary.map((entry) => (
              <li key={entry.de} className="flex items-center gap-3 py-2">
                <span lang="de" className="font-bold">
                  {entry.de}
                </span>
                <span className="ml-auto text-right text-sm text-stone-700 dark:text-stone-300">{entry.en}</span>
                <SpeakButton text={entry.de.replace(/ \(.*\)/, "")} size="sm" />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <h2 className="on-backdrop mt-8 mb-3 w-fit text-2xl font-black">Did you understand it?</h2>
      <div className="space-y-4">
        {questions.map((question, i) => (
          <QuestionCard key={question.question} question={question} chosen={chosen[i]} onChoose={(option) => choose(i, option)} />
        ))}
      </div>

      <div role="status">
        {finished && (
          <Card className="mt-4 text-center sm:p-6">
            <p className="text-5xl" aria-hidden="true">
              {correct === total ? "🏆" : correct > 0 ? "👍" : "💪"}
            </p>
            <p className="mt-2 text-xl font-extrabold">
              {correct} of {total} correct
            </p>
            <p className="mt-1 text-stone-700 dark:text-stone-300">
              {correct === total ? "You understood everything. Super!" : "Read the text again and look for the quotes."}
            </p>
            <div className="mx-auto mt-5 grid max-w-md gap-2">
              {next && (
                <Link to={`/reading/${next.id}`} className="gel flex min-h-12 items-center justify-center rounded-2xl px-5 py-2 font-bold text-stone-950">
                  <span>
                    Next text: <span lang="de">{next.title}</span> →
                  </span>
                </Link>
              )}
              <Button variant={next ? "secondary" : "primary"} onClick={restart}>
                Read it again
              </Button>
              <Link to="/reading" className="flex min-h-11 items-center justify-center text-sm font-medium underline underline-offset-4">
                All texts
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

type CardProps = {
  question: Omit<ReadingQuestion, "options"> & { options: string[]; answer: string };
  chosen: string | undefined;
  onChoose: (option: string) => void;
};

/** One question. After answering: right and wrong options, and the sentence from the text that proves it. */
function QuestionCard({ question, chosen, onChoose }: CardProps) {
  const isCorrect = chosen === question.answer;
  function optionStyle(option: string): string {
    if (chosen === undefined) return "";
    if (option === question.answer) return "!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950";
    if (option === chosen) return "!border-rose-500 !bg-rose-50 dark:!bg-rose-950";
    return "opacity-50";
  }
  return (
    <Card className="sm:p-6">
      <h3 className="text-lg font-bold">{question.question}</h3>
      <div className="mt-3 grid gap-2">
        {question.options.map((option) => (
          <Button
            key={option}
            variant="secondary"
            onClick={() => onChoose(option)}
            className={`flex items-center gap-3 py-2.5 text-left ${optionStyle(option)}`}
          >
            <span className="flex-1">{option}</span>
            {chosen !== undefined && option === question.answer && <span aria-label="correct">✓</span>}
            {chosen === option && !isCorrect && <span aria-label="wrong">✕</span>}
          </Button>
        ))}
      </div>
      <div aria-live="polite">
        {chosen !== undefined && (
          <p className="glass-inset mt-3 rounded-2xl px-4 py-3">
            <span className={`font-bold ${isCorrect ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
              {isCorrect ? "Richtig! " : "Not quite. "}
            </span>
            The text says: <em lang="de">{question.quote.startsWith("„") ? question.quote : `„${question.quote}“`}</em>
          </p>
        )}
      </div>
    </Card>
  );
}
