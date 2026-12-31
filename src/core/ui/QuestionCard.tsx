import { courseInfo, getCourse, otherLanguage } from "../course.ts";
import { t } from "../i18n/index.ts";
import { Button } from "./Button.tsx";
import { AnswerMark } from "./AnswerMark.tsx";
import { Card } from "./Card.tsx";

type CardProps = {
  /** `quote`: the sentence from the text that proves the answer. */
  question: { question: string; options: string[]; answer: string; quote: string };
  chosen: string | undefined;
  onChoose: (option: string) => void;
};

/** One question. After answering: right and wrong options, and the sentence from the text that proves it. */
export function QuestionCard({ question, chosen, onChoose }: CardProps) {
  const isCorrect = chosen === question.answer;
  const course = getCourse();
  const [open, close] = { de: ["„", "“"], en: ["“", "”"], sv: ["”", "”"] }[course];
  const quote = /^[„“”]/.test(question.quote) ? question.quote : `${open}${question.quote}${close}`;
  function optionStyle(option: string): string {
    if (chosen === undefined) return "";
    if (option === question.answer) return "!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950";
    if (option === chosen) return "!border-rose-500 !bg-rose-50 dark:!bg-rose-950";
    return "opacity-50";
  }
  return (
    <Card className="sm:p-6">
      <h3 lang={otherLanguage(course)} className="text-lg font-bold">{question.question}</h3>
      <div lang={otherLanguage(course)} className="mt-3 grid gap-2">
        {question.options.map((option) => (
          <Button
            key={option}
            variant="secondary"
            onClick={() => onChoose(option)}
            className={`flex items-center gap-3 py-2.5 text-left ${optionStyle(option)}`}
          >
            <span className="flex-1">{option}</span>
            {chosen !== undefined && option === question.answer && <AnswerMark correct />}
            {chosen === option && !isCorrect && <AnswerMark correct={false} />}
          </Button>
        ))}
      </div>
      <div aria-live="polite">
        {chosen !== undefined && (
          <p className="glass-inset mt-3 rounded-2xl px-4 py-3">
            <span className={`font-bold ${isCorrect ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
              {isCorrect ? `${courseInfo().right} ` : t("Not quite. ")}
            </span> {t("The text says:")} <em lang={course}>{quote}</em>
          </p>
        )}
      </div>
    </Card>
  );
}
