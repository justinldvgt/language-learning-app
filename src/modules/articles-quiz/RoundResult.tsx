import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { ARTICLE_TEXT, type QuizAnswer } from "./QuizRound.tsx";

type RoundResultProps = {
  answers: QuizAnswer[];
  onPlayAgain: () => void;
  onBack: () => void;
};

/** Score of a round, plus the words to look at again. */
export function RoundResult({ answers, onPlayAgain, onBack }: RoundResultProps) {
  const score = answers.filter((a) => a.correct).length;
  const mistakes = answers.filter((a) => !a.correct);
  const perfect = mistakes.length === 0;

  return (
    <div className="space-y-4">
      <Card className="text-center">
        <p className="text-4xl" aria-hidden="true">
          {perfect ? "🏆" : score >= answers.length / 2 ? "👍" : "💪"}
        </p>
        <h2 className="mt-2 text-xl font-bold">
          {score} / {answers.length} correct
        </h2>
        <p className="text-stone-600 dark:text-stone-400">
          {perfect ? "Perfekt! Every article right." : "Words you missed come back sooner."}
        </p>
      </Card>

      {mistakes.length > 0 && (
        <Card>
          <h3 className="mb-2 font-semibold">Remember these</h3>
          <ul className="divide-y divide-stone-200 dark:divide-stone-800">
            {mistakes.map(({ word, chosen }) => (
              <li key={word.key} className="flex items-baseline justify-between gap-3 py-2">
                <span className="text-lg font-semibold">
                  <span className={ARTICLE_TEXT[word.article!]}>{word.article}</span> {word.german}
                </span>
                <span className="text-sm text-stone-500">
                  you said <s>{chosen}</s>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onBack}>
          Change topic
        </Button>
        <Button onClick={onPlayAgain}>Play again</Button>
      </div>
    </div>
  );
}
